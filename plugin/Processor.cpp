#include "Processor.h"
#include "Editor.h"
#include <BinaryData.h>

namespace
{
std::vector<float> floatsFrom (const juce::String& base64)
{
    juce::MemoryOutputStream out;
    if (base64.isEmpty() || ! juce::Base64::convertFromBase64 (out, base64)) return {};
    std::vector<float> f (out.getDataSize() / sizeof (float));
    std::memcpy (f.data(), out.getData(), f.size() * sizeof (float));
    for (auto& x : f) if (! std::isfinite (x)) x = 0.0f;
    return f;
}
juce::String base64From (const std::vector<float>& f) { return f.empty() ? juce::String() : juce::Base64::toBase64 (f.data(), f.size() * sizeof (float)); }
constexpr char kMark[] = "perkiestra1";
}

juce::AudioProcessor::BusesProperties PerkiestraProcessor::buses()
{
    auto b = BusesProperties().withOutput ("main", juce::AudioChannelSet::stereo(), true);
    // on from the start, because some hosts never ask again. they stay silent until "outputs apart" is on
    for (int i = 0; i < pk::kSeats; ++i) b = b.withOutput ("drum " + juce::String (i + 1), juce::AudioChannelSet::stereo(), true);
    return b;
}
PerkiestraProcessor::PerkiestraProcessor() : AudioProcessor (buses())
{
    for (auto& k : makeKnobs()) { knobs.push_back (k.get()); bySetting[(size_t) k->setting] = k.get(); addParameter (k.release()); }
    sent.fill (1.0e9f);
    // it can play before anybody has opened the window: the first ensemble is built in
    readState (juce::JSON::parse (juce::String::fromUTF8 (data::default_json, data::default_jsonSize)), true);
    // new ones begin with whatever you listened on last
    if (const auto f = folder().getChildFile ("ears.json"); f.existsAsFile()) knobFor (36)->setStandard ((float) f.loadFileAsString().getIntValue());
    startTimerHz (30);
}

PerkiestraProcessor::~PerkiestraProcessor()
{
    stopTimer();
    pk::Synth::free (synth);
    for (auto* list : { &door, &used, &done }) for (auto* p : *list) delete p;
}

juce::File PerkiestraProcessor::folder() { return juce::File::getSpecialLocation (juce::File::userDocumentsDirectory).getChildFile ("perkiestra"); }

bool PerkiestraProcessor::isBusesLayoutSupported (const BusesLayout& l) const
{
    if (l.getMainOutputChannelSet() != juce::AudioChannelSet::stereo()) return false;
    for (int i = 1; i < l.outputBuses.size(); ++i)
        if (! l.outputBuses[i].isDisabled() && l.outputBuses[i] != juce::AudioChannelSet::stereo()) return false;
    return true;
}

void PerkiestraProcessor::prepareToPlay (double sampleRate, int block)
{
    aside.setSize (pk::kSeats * 2, juce::jmax (block, 64));
    load.reset (sampleRate, juce::jmax (1, block));
    if (synth == nullptr || std::abs (rate - sampleRate) > 0.01)
    {
        pk::Synth::free (synth);
        synth = pk::Synth::make ((float) sampleRate);
        rate = sampleRate;
        sent.fill (1.0e9f);
        waySent = -1;
        bringPieces (true);
    }
    setLatencySamples (knobFor (38)->raw() > 0.5f ? juce::roundToInt (0.06 * sampleRate) : 0);
}

// ---- pieces: the window's thread puts them at the door, the audio thread takes them and leaves the old ones, the window's thread throws those away ----
void PerkiestraProcessor::setPiece (int part, std::vector<float> f)
{
    if (part < 0 || part >= pk::kPieces) return;
    { const juce::ScopedLock l (keepLock); kept[(size_t) part] = f; }
    auto* fresh = new Piece (std::move (f));
    Piece* late = nullptr;
    { const juce::SpinLock::ScopedLockType l (doorLock); late = door[(size_t) part]; door[(size_t) part] = fresh; }
    delete late;
}
void PerkiestraProcessor::bringPieces (bool all)
{
    for (int i = 0; all && i < pk::kPieces; ++i) { Piece f; { const juce::ScopedLock l (keepLock); f = kept[(size_t) i]; } setPiece (i, std::move (f)); }
}
void PerkiestraProcessor::setWay (int w) { way = juce::jlimit (0, 5, w); wayNow = way; }
void PerkiestraProcessor::setWindow (const juce::String& s, const juce::String& p)
{
    { const juce::ScopedLock l (keepLock); if (s.isNotEmpty()) snapshot = s; if (p.isNotEmpty()) pageName = p; }
    updateHostDisplay (ChangeDetails().withNonParameterStateChanged (true));
}
juce::String PerkiestraProcessor::getSnapshot() const { const juce::ScopedLock l (keepLock); return snapshot; }
juce::String PerkiestraProcessor::getPage() const { const juce::ScopedLock l (keepLock); return pageName; }

void PerkiestraProcessor::command (const Command& c)
{
    int a, na, b, nb; commandFifo.prepareToWrite (1, a, na, b, nb);
    if (na > 0) commands[(size_t) a] = c;
    commandFifo.finishedWrite (na);
}

// a hand on a knob in the window. the host records automation between touch and let go, so a hand stays on for a moment after the last movement
void PerkiestraProcessor::setFromWindow (int setting, float v, bool many)
{
    auto* k = knobFor (setting);
    if (k == nullptr) return;
    if (! many && ! k->isDiscrete())
    {
        if (touching[(size_t) setting] == 0) k->beginChangeGesture();
        touching[(size_t) setting] = 9;
        k->tell (v);
    }
    else if (std::abs (k->raw() - k->clean (v)) > 1.0e-6f)
    {
        const bool held = touching[(size_t) setting] > 0;
        if (! held) k->beginChangeGesture();
        k->tell (v);
        if (! held) k->endChangeGesture();
    }
}

void PerkiestraProcessor::timerCallback()
{
    for (int i = 0; i < pk::kSettings; ++i)
        if (touching[(size_t) i] > 0 && --touching[(size_t) i] == 0) bySetting[(size_t) i]->endChangeGesture();

    std::array<Piece*, pk::kPieces> old {};
    { const juce::SpinLock::ScopedLockType l (doorLock); std::swap (old, done); }
    for (auto* p : old) delete p;

    const int late = rate > 0 && knobFor (38)->raw() > 0.5f ? juce::roundToInt (0.06 * rate) : 0;
    if (late != getLatencySamples()) setLatencySamples (late);

    // the mod wheel moves the force of the rhythm. the host should see it move
    float w; { const juce::SpinLock::ScopedLockType l (reportLock); w = shared.wheel; }
    if (w >= 0 && std::abs (w - wheelSeen) > 1.0e-4f) { wheelSeen = w; knobFor (0)->tell (w); }
}

void PerkiestraProcessor::processBlock (juce::AudioBuffer<float>& buffer, juce::MidiBuffer& midi)
{
    juce::ScopedNoDenormals quiet;
    const juce::AudioProcessLoadMeasurer::ScopedTimer timer (load);
    const int n = buffer.getNumSamples();
    buffer.clear();
    if (synth == nullptr || n == 0 || buffer.getNumChannels() < 2) return;

    {
        const juce::SpinLock::ScopedTryLockType l (doorLock);
        if (l.isLocked())
            for (size_t i = 0; i < door.size(); ++i)
                if (door[i] != nullptr && done[i] == nullptr)
                {
                    synth->piece ((int) i, door[i]->data(), (int) door[i]->size());
                    done[i] = used[i]; used[i] = door[i]; door[i] = nullptr;
                }
    }
    for (auto* k : knobs) { const float v = k->raw(); auto& s = sent[(size_t) k->setting]; if (std::abs (v - s) > 0.0f) { s = v; synth->set (k->setting, v); } }
    if (const int w = wayNow.load(); w != waySent) { waySent = w; synth->way (w); }

    int a, na, b, nb; commandFifo.prepareToRead (commandFifo.getNumReady(), a, na, b, nb);
    for (int i = 0; i < na + nb; ++i)
    {
        const auto& c = commands[(size_t) (i < na ? a + i : b + i - na)];
        switch (c.what)
        {
            case Command::hit: synth->hit (c.seat, c.stroke, c.force, c.before, c.tone); break;
            case Command::rollOn: synth->rollOn (c.seat, c.stroke, c.force); break;
            case Command::press: synth->press (c.seat, c.stroke, c.force); break;
            case Command::rollOff: synth->rollOff (c.seat, c.stroke); break;
            case Command::alone: synth->alone(); break;
            case Command::hush: synth->hush(); break;
        }
    }
    commandFifo.finishedRead (na + nb);
    for (const auto m : midi) if (m.numBytes >= 2 && m.data[0] < 0xf0) synth->midi (m.data[0], m.data[1], m.numBytes > 2 ? m.data[2] : 0, m.samplePosition);
    midi.clear();

    bool runs = false; double beat = 0, bpm = 0;
    if (auto* head = getPlayHead())
        if (const auto p = head->getPosition())
        {
            if (const auto t = p->getBpm()) bpm = *t;
            if (const auto q = p->getPpqPosition()) { beat = *q; runs = p->getIsPlaying(); }
        }
    songBpm = bpm;
    if (bpm <= 0) bpm = ownBpm;

    const bool apart = sent[39] > 0.5f;
    for (int from = 0; from < n;)
    {
        // a host may send more than it announced
        const int len = juce::jmin (n - from, aside.getNumSamples());
        float* each[pk::kSeats * 2];
        bool home[pk::kSeats];
        if (apart)
            for (int s = 0; s < pk::kSeats; ++s)
            {
                auto* bus = s + 1 < getBusCount (false) ? getBus (false, s + 1) : nullptr;
                home[s] = bus == nullptr || ! bus->isEnabled();
                for (int c = 0; c < 2; ++c)
                {
                    const int ch = home[s] ? 0 : getChannelIndexInProcessBlockBuffer (false, s + 1, c);
                    home[s] = home[s] || ch >= buffer.getNumChannels();
                    each[s * 2 + c] = home[s] ? aside.getWritePointer (s * 2 + c) : buffer.getWritePointer (ch, from);
                }
            }
        synth->process (buffer.getWritePointer (0, from), buffer.getWritePointer (1, from), apart ? each : nullptr, len, runs, beat + (double) from / getSampleRate() * bpm / 60.0, bpm);
        if (apart)
            for (int s = 0; s < pk::kSeats; ++s)
                if (home[s]) for (int c = 0; c < 2; ++c) buffer.addFrom (c, from, each[s * 2 + c], len);
        from += len;
    }
    cpu = (float) load.getLoadAsProportion();

    const juce::SpinLock::ScopedTryLockType l (reportLock);
    if (! l.isLocked()) return;
    synth->report (shared);
    // the mod wheel is a hand on the same knob
    if (const float w = shared.wheel; w >= 0 && std::abs (w - wheelHeard) > 1.0e-5f) { wheelHeard = w; knobFor (0)->put (w); sent[0] = knobFor (0)->raw(); }
}

bool PerkiestraProcessor::takeReport (pk::Report& r)
{
    const juce::SpinLock::ScopedLockType l (reportLock);
    r = shared;
    shared.events = shared.played = 0;
    shared.peak = 0;
    return synth != nullptr;
}

// ---- saving ----
void PerkiestraProcessor::getStateInformation (juce::MemoryBlock& out)
{
    auto* o = new juce::DynamicObject();
    const juce::var v (o);
    juce::Array<juce::var> q, p;
    for (auto* k : knobs) q.add (juce::Array<juce::var> { k->paramID, (double) k->raw() });
    {
        const juce::ScopedLock l (keepLock);
        for (const auto& f : kept) p.add (base64From (f));
        o->setProperty ("snap", snapshot);
        o->setProperty ("page", pageName);
        o->setProperty ("way", way);
    }
    o->setProperty ("version", JucePlugin_VersionString);
    o->setProperty ("scale", windowScale);
    o->setProperty ("q", q);
    o->setProperty ("pieces", p);
    const auto text = juce::JSON::toString (v, true);
    juce::MemoryOutputStream stream (out, false);
    stream.write (kMark, sizeof (kMark));
    juce::GZIPCompressorOutputStream zip (stream, 6);
    zip.write (text.toRawUTF8(), text.getNumBytesAsUTF8());
    zip.flush();
}

void PerkiestraProcessor::setStateInformation (const void* d, int size)
{
    if (d == nullptr || size <= (int) sizeof (kMark) || std::memcmp (d, kMark, sizeof (kMark)) != 0) return;
    juce::MemoryInputStream in (static_cast<const char*> (d) + sizeof (kMark), (size_t) size - sizeof (kMark), false);
    juce::GZIPDecompressorInputStream zip (in);
    if (readState (juce::JSON::parse (zip.readEntireStreamAsString()), false)) ++loaded;
}

bool PerkiestraProcessor::readState (const juce::var& v, bool start)
{
    const auto* q = v["q"].getArray();
    const auto* p = v["pieces"].getArray();
    if (q == nullptr || p == nullptr) return false;
    for (const auto& x : *q)
        if (const auto* pair = x.getArray(); pair != nullptr && pair->size() == 2)
            for (auto* k : knobs)
                if (k->paramID == (*pair)[0].toString())
                {
                    const auto n = (float) (double) (*pair)[1];
                    if (start) k->setStandard (n); else { k->put (n); k->sendValueChangedMessageToListeners (k->getValue()); }
                }
    {
        const juce::ScopedLock l (keepLock);
        snapshot = v["snap"].toString();
        if (v["page"].isString()) pageName = v["page"].toString();
        for (size_t i = 0; i < kept.size(); ++i) kept[i] = (int) i < p->size() ? floatsFrom ((*p)[(int) i].toString()) : Piece();
    }
    setWay ((int) v["way"]);
    if (v.hasProperty ("scale")) windowScale = juce::jlimit (0.5f, 3.0f, (float) (double) v["scale"]);
    bringPieces (true);
    return true;
}

juce::AudioProcessorEditor* PerkiestraProcessor::createEditor() { return new PerkiestraEditor (*this); }
juce::AudioProcessor* JUCE_CALLTYPE createPluginFilter() { return new PerkiestraProcessor(); }
