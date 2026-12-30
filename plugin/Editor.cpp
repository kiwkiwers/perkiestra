#include "Editor.h"
#include <BinaryData.h>

using juce::String;
using juce::var;

namespace
{
constexpr int kW = 1300, kH = 760, kPanel = 300;
const juce::Colour kSlate { 0xff2c2f32 };

// web views disagree about the encoding of pages like this one, so everything beyond plain ASCII is written as an escape
std::vector<std::byte> asciiPage (const char* text, int size)
{
    std::vector<std::byte> out;
    out.reserve ((size_t) size + 8192);
    const auto put = [&out] (const char* c) { for (; *c != 0; ++c) out.push_back ((std::byte) *c); };
    const auto src = String::fromUTF8 (text, size);
    bool script = false;
    char esc[16];
    for (auto p = src.getCharPointer(); ! p.isEmpty();)
    {
        if (*p == '<')
        {
            if (! script && juce::CharacterFunctions::compareIgnoreCaseUpTo (p, juce::CharPointer_ASCII ("<script"), 7) == 0) script = true;
            else if (script && juce::CharacterFunctions::compareIgnoreCaseUpTo (p, juce::CharPointer_ASCII ("</script"), 8) == 0) script = false;
        }
        const auto c = (unsigned int) p.getAndAdvance();
        if (c < 128) { out.push_back ((std::byte) c); continue; }
        if (! script) { std::snprintf (esc, sizeof (esc), "&#x%x;", c); put (esc); continue; }
        const auto unit = [&] (unsigned int u) { std::snprintf (esc, sizeof (esc), "\\u%04x", u); put (esc); };
        if (c > 0xffff) { unit (0xd800 + ((c - 0x10000) >> 10)); unit (0xdc00 + ((c - 0x10000) & 0x3ff)); } else unit (c);
    }
    return out;
}

// what the page may keep between days, and in which file
constexpr const char* kKept[][2] { { "own", "ensembles.json" }, { "learned", "drums.json" }, { "rhythms", "rhythms.json" }, { "fav", "favourites.json" }, { "taste", "tastes.json" }, { "ears", "ears.json" } };
juce::File keeping (const String& key)
{
    for (const auto& k : kKept) if (key == k[0]) return PerkiestraProcessor::folder().getChildFile (k[1]);
    return {};
}

std::vector<float> floatsOf (const var& base64)
{
    juce::MemoryOutputStream out;
    std::vector<float> f;
    if (const auto s = base64.toString(); s.isNotEmpty() && juce::Base64::convertFromBase64 (out, s))
    {
        f.resize (out.getDataSize() / sizeof (float));
        std::memcpy (f.data(), out.getData(), f.size() * sizeof (float));
        for (auto& y : f) if (! std::isfinite (y)) y = 0.0f;
    }
    return f;
}
// strokes by hand, on the stage or on the bench
void strike (PerkiestraProcessor& proc, const var& m, bool onBench)
{
    using C = PerkiestraProcessor::Command;
    const auto num = [&m] (const char* name, int i) { const auto* a = m[name].getArray(); return a != nullptr && i < a->size() ? (float) (double) (*a)[i] : 0.0f; };
    if (m.hasProperty ("hit")) proc.command ({ C::hit, (int) num ("hit", 0), (int) num ("hit", 1), (int) num ("hit", 3), num ("hit", 2), num ("hit", 4), onBench });
    if (m.hasProperty ("rollOn")) proc.command ({ C::rollOn, (int) num ("rollOn", 0), (int) num ("rollOn", 1), 0, num ("rollOn", 2), 0, onBench });
    if (m.hasProperty ("press")) proc.command ({ C::press, (int) num ("press", 0), (int) num ("press", 1), 0, num ("press", 2), 0, onBench });
    if (m.hasProperty ("rollOff")) proc.command ({ C::rollOff, (int) num ("rollOff", 0), (int) num ("rollOff", 1), 0, 0, 0, onBench });
    if (m.hasProperty ("hush")) proc.command ({ C::hush, 0, 0, 0, 0, 0, onBench });
}

var list (const float* x, int n)
{
    juce::Array<var> a;
    a.ensureStorageAllocated (n);
    for (int i = 0; i < n; ++i) a.add (std::round ((double) x[i] * 1.0e4) / 1.0e4);
    return a;
}
}

PerkiestraEditor::Web::Options PerkiestraEditor::options (PerkiestraEditor& e)
{
    // one browser profile per program, so two of them never fight over it
    const auto profile = juce::File::getSpecialLocation (juce::File::tempDirectory).getChildFile ("perkiestra-" + juce::File::getSpecialLocation (juce::File::hostApplicationPath).getFileNameWithoutExtension());
    auto o = Web::Options {};
   #if JUCE_WINDOWS
    o = o.withBackend (Web::Options::Backend::webview2);
   #endif
    return o.withWinWebView2Options (Web::Options::WinWebView2 {}.withUserDataFolder (profile).withStatusBarDisabled().withBuiltInErrorPageDisabled().withBackgroundColour (kSlate))
        .withKeepPageLoadedWhenBrowserIsHidden()
        .withNativeIntegrationEnabled()
        .withResourceProvider ([] (const String& path) { return resource (path); })
        .withEventListener ("ui", [&e] (var v) { e.heard (v); });
}

PerkiestraEditor::PerkiestraEditor (PerkiestraProcessor& p) : AudioProcessorEditor (p), proc (p)
{
    setOpaque (true);
    float z = proc.windowScale;   // before anything below changes the size
    told.fill (1.0e9f);
    seen = proc.loaded;
    const auto o = options (*this);
    if (Web::areOptionsSupported (o)) { web = std::make_unique<Web> (o); addAndMakeVisible (*web); web->goToURL (Web::getResourceProviderRoot()); }
    if (const auto* d = juce::Desktop::getInstance().getDisplays().getPrimaryDisplay())
        z = juce::jmax (0.65f, juce::jmin (z, (float) d->userBounds.getWidth() * 0.96f / (float) across(), ((float) d->userBounds.getHeight() - 70.0f) / kH));
    first = { juce::roundToInt ((float) across() * z), juce::roundToInt (kH * z) };
    setSize (first.x, first.y);
    setResizable (true, true);
    limits();
    startTimerHz (40);
}
// the bench belongs to the window: without it the stage is heard again
PerkiestraEditor::~PerkiestraEditor() { stopTimer(); proc.openBench (PerkiestraProcessor::closed); }

int PerkiestraEditor::across() const { return kW + (proc.windowPanel ? kPanel : 0); }
void PerkiestraEditor::limits()
{
    const int w = across();
    if (auto* c = getConstrainer()) c->setFixedAspectRatio ((double) w / kH);
    setResizeLimits (w * 6 / 10, kH * 6 / 10, w * 22 / 10, kH * 22 / 10);
    if (auto* c = getConstrainer()) c->setFixedAspectRatio ((double) w / kH);
}
void PerkiestraEditor::setPanel (bool open)
{
    if (open == proc.windowPanel) return;
    const float now = (float) getHeight() / (float) kH;
    float z = open || before <= 0 ? now : before;
    before = 0;
    proc.windowPanel = open;
    if (open)
        if (const auto* d = juce::Desktop::getInstance().getDisplays().getDisplayForRect (getScreenBounds()))
            if (const float most = (float) d->userBounds.getWidth() * 0.98f / (float) across(); z > most) { before = z; z = juce::jmax (0.6f, most); }
    limits();
    setSize (juce::roundToInt ((float) across() * z), juce::roundToInt (kH * z));
}

void PerkiestraEditor::resized() { if (web != nullptr) web->setBounds (getLocalBounds()); proc.windowScale = (float) getHeight() / (float) kH; }
void PerkiestraEditor::paint (juce::Graphics& g)
{
    g.fillAll (kSlate);
    if (web != nullptr) return;
    g.setColour (juce::Colours::white);
    g.setFont (juce::FontOptions (18.0f));
    g.drawFittedText ("perkiestra plays, but its window needs the Microsoft Edge WebView2 Runtime.\nInstall it from Microsoft (search for \"WebView2 Runtime\"), then open this window again.", getLocalBounds().reduced (40), juce::Justification::centred, 4);
}

std::optional<PerkiestraEditor::Web::Resource> PerkiestraEditor::resource (const String& path)
{
    if (path != "/" && path != "/index.html" && path.isNotEmpty()) return std::nullopt;
    static const auto page = asciiPage (data::index_html, data::index_htmlSize);
    return Web::Resource { page, "text/html" };
}

// ---- from the page ----
void PerkiestraEditor::heard (const var& m)
{
    using C = PerkiestraProcessor::Command;
    if (m.hasProperty ("ready")) { begin(); return; }
    if (const auto* q = m["q"].getArray())
    {
        const bool many = q->size() > 8;
        for (int i = 0; i + 1 < q->size(); i += 2)
            if (const int id = (int) (*q)[i]; auto* k = proc.knobFor (id))
            {
                const auto v = (float) (double) (*q)[i + 1];
                proc.setFromWindow (id, v, many);
                told[(size_t) id] = k->raw();
            }
    }
    if (const auto* pieces = m["piece"].getArray())
        for (const auto& x : *pieces)
            if (const auto* a = x.getArray(); a != nullptr && a->size() == 2) proc.setPiece ((int) (*a)[0], floatsOf ((*a)[1]));
    if (const auto& b = m["bench"]; b.isObject())
    {
        if (const auto* q = b["q"].getArray()) for (int i = 0; i + 1 < q->size(); i += 2) if (const auto v = (float) (double) (*q)[i + 1]; std::isfinite (v)) proc.setBench ((int) (*q)[i], v);
        if (const auto* pieces = b["piece"].getArray())
            for (const auto& x : *pieces)
                if (const auto* a = x.getArray(); a != nullptr && a->size() == 2) proc.setBenchPiece ((int) (*a)[0], floatsOf ((*a)[1]));
        if (b.hasProperty ("way")) proc.benchWay = (int) b["way"];
        if (b.hasProperty ("bpm")) proc.benchBpm = juce::jlimit (20.0, 400.0, (double) b["bpm"]);
        if (b.hasProperty ("on")) proc.openBench ((PerkiestraProcessor::Bench) juce::jlimit (0, 2, (int) b["on"]));
        if (b.hasProperty ("play")) proc.command ({ (int) b["play"] != 0 ? C::play : C::quiet, 0, 0, 0, 0, 0, true });
        strike (proc, b, true);
    }
    if (m.hasProperty ("way")) proc.setWay ((int) m["way"]);
    if (m.hasProperty ("play"))
    {
        const bool on = (int) m["play"] != 0;
        proc.setFromWindow (37, on ? 1.0f : 0.0f, false);
        told[37] = on ? 1.0f : 0.0f;
        if (on) proc.command ({ C::alone });
    }
    strike (proc, m, false);
    if (m.hasProperty ("bpm")) proc.ownBpm = juce::jlimit (20.0, 400.0, (double) m["bpm"]);
    if (m.hasProperty ("panel")) setPanel ((int) m["panel"] != 0);
    if (m.hasProperty ("snap")) proc.setWindow (m["snap"].toString(), m["page"].toString());
    if (m.hasProperty ("space")) if (auto* peer = getPeer()) passSpaceToHost (peer->getNativeHandle());
    if (const auto* k = m["keep"].getArray(); k != nullptr && k->size() == 2)
        if (const auto f = keeping ((*k)[0].toString()); f != juce::File())
    {
        f.getParentDirectory().createDirectory();
        f.replaceWithText ((*k)[1].toString());
    }
    if (const auto* d = m["drag"].getArray(); d != nullptr && d->size() == 2)
    {
        const auto dir = juce::File::getSpecialLocation (juce::File::tempDirectory).getChildFile ("perkiestra midi");
        dir.createDirectory();
        const auto f = dir.getChildFile (juce::File::createLegalFileName ((*d)[0].toString()) + ".mid");
        juce::MemoryOutputStream out;
        if (juce::Base64::convertFromBase64 (out, (*d)[1].toString()) && f.replaceWithData (out.getData(), out.getDataSize()))
            juce::MessageManager::callAsync ([f] { dragFileOut (f); });
    }
}

// ---- to the page ----
void PerkiestraEditor::begin()
{
    proc.openBench (PerkiestraProcessor::closed);   // a page that begins has nothing on its bench yet
    auto* o = new juce::DynamicObject();
    const var v (o);
    auto* info = new juce::DynamicObject();
    info->setProperty ("version", JucePlugin_VersionString);
    info->setProperty ("alone", proc.wrapperType == juce::AudioProcessor::wrapperType_Standalone);
    info->setProperty ("host", juce::PluginHostType().getHostDescription());
    auto* store = new juce::DynamicObject();
    for (const auto& k : kKept) { const auto f = keeping (k[0]); store->setProperty (k[0], f.existsAsFile() ? f.loadFileAsString() : String ("null")); }
    juce::Array<var> q;
    for (auto* k : proc.allKnobs()) { told[(size_t) k->setting] = k->raw(); q.add (k->setting); q.add ((double) k->raw()); }
    o->setProperty ("begin", 1);
    o->setProperty ("info", var (info));
    o->setProperty ("store", var (store));
    o->setProperty ("snap", proc.getSnapshot());
    o->setProperty ("page", proc.getPage());
    o->setProperty ("way", proc.getWay());
    o->setProperty ("panel", proc.windowPanel ? 1 : 0);
    o->setProperty ("q", q);
    if (seen != proc.loaded) { limits(); setSize (juce::roundToInt ((float) across() * (float) getHeight() / (float) kH), getHeight()); }   // another project, perhaps with the panel open
    seen = proc.loaded;
    awake = true;
    if (first.x > 0 && getWidth() < first.x) setSize (first.x, first.y);   // some hosts open every window as small as it can be
    first = {};
    web->emitEventIfBrowserIsVisible ("host", v);
}

void PerkiestraEditor::timerCallback()
{
    if (web == nullptr || ! awake) return;
    if (seen != proc.loaded) { begin(); return; }   // the host has brought another state
    int whose = 0;
    if (! proc.takeReport (report, whose)) return;

    juce::Array<var> q;
    for (auto* k : proc.allKnobs())
    {
        auto& t = told[(size_t) k->setting];
        const float v = k->raw();
        if (std::abs (v - t) > 2.0e-5f * (k->hi - k->lo)) { t = v; q.add (k->setting); q.add ((double) v); }
    }
    // when nothing happens, nothing is sent, apart from a sign of life now and then
    const bool runs = proc.songRuns;
    const bool still = q.isEmpty() && runs == ran && report.events == 0 && report.played == 0 && report.alive == 0 && report.state < 2 && report.links == 0;
    sleep = still ? sleep + 1 : 0;
    if (sleep > 40 && sleep % 20 != 0) return;

    auto* o = new juce::DynamicObject();
    const var v (o);
    if (! q.isEmpty()) o->setProperty ("q", q);
    if (report.events > 0) o->setProperty ("ev", list (report.event, report.events * 6));
    if (report.played > 0) o->setProperty ("pl", list (report.hand, report.played * 4));
    o->setProperty ("bench", whose);
    if (runs != ran) o->setProperty ("runs", runs);
    ran = runs;
    o->setProperty ("seats", list (report.seat, 8));
    o->setProperty ("lv", report.peak);
    o->setProperty ("alive", report.alive);
    o->setProperty ("beat", report.beat);
    o->setProperty ("state", report.state);
    o->setProperty ("pat", report.pattern);
    o->setProperty ("mv", list (report.moves, 8));
    if (report.links > 0) o->setProperty ("ml", list (report.link, report.links));
    o->setProperty ("at", list (report.at, 27));
    o->setProperty ("turn", report.turn);
    juce::Array<var> held;
    for (int i = 0; i < 128; ++i) if (report.held[i]) held.add (i);
    o->setProperty ("held", held);
    o->setProperty ("cpu", proc.cpu.load());
    if (const double b = proc.songBpm; b > 0) o->setProperty ("bpm", b);
    web->emitEventIfBrowserIsVisible ("host", v);
}
