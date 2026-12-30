#pragma once
#include <juce_audio_utils/juce_audio_utils.h>
#include "../engine/Synth.h"
#include "Knobs.h"

// Between the host and the engine. Three threads meet here: the window's (it writes pieces and commands), the audio one (it takes them, and never waits
// for anybody), and whoever the host uses to save and to load.
// There are two engines. The stage is what a project is made of. The bench belongs to the window: tastes play on it, and the workshop. It is never saved,
// no parameter moves it, and when the host renders to a file it does not exist.
class PerkiestraProcessor final : public juce::AudioProcessor, private juce::Timer
{
public:
    PerkiestraProcessor();
    ~PerkiestraProcessor() override;

    void prepareToPlay (double, int) override;
    void releaseResources() override {}
    bool isBusesLayoutSupported (const BusesLayout&) const override;
    void processBlock (juce::AudioBuffer<float>&, juce::MidiBuffer&) override;
    using AudioProcessor::processBlock;
    juce::AudioProcessorEditor* createEditor() override;
    bool hasEditor() const override { return true; }
    const juce::String getName() const override { return "perkiestra"; }
    bool acceptsMidi() const override { return true; }
    bool producesMidi() const override { return false; }
    bool supportsMPE() const override { return true; }
    double getTailLengthSeconds() const override { return 8.0; }
    int getNumPrograms() override { return 1; }
    int getCurrentProgram() override { return 0; }
    void setCurrentProgram (int) override {}
    const juce::String getProgramName (int) override { return "perkiestra"; }
    void changeProgramName (int, const juce::String&) override {}
    void getStateInformation (juce::MemoryBlock&) override;
    void setStateInformation (const void*, int) override;

    // ---- for the window ----
    struct Command { enum What { hit, rollOn, press, rollOff, alone, hush, play, quiet } what; int seat = 0, stroke = 0, before = 0; float force = 0, tone = 0; bool onBench = false; };
    void command (const Command&);
    void setPiece (int part, std::vector<float>);
    enum Bench { closed, taste, workshop };        // a taste plays along with the stage, the workshop instead of it
    void openBench (Bench);
    void setBenchPiece (int part, std::vector<float>);
    void setBench (int setting, float value) { if (setting >= 0 && setting < pk::kSettings) benchValue[(size_t) setting] = value; }
    std::atomic<double> benchBpm { 104.0 };
    std::atomic<int> benchWay { 0 };
    void setWay (int);
    int getWay() const { return way; }
    void setWindow (const juce::String& snapshot, const juce::String& page);
    juce::String getSnapshot() const;
    juce::String getPage() const;
    void setFromWindow (int setting, float value, bool many);
    Knob* knobFor (int setting) const { return setting >= 0 && setting < pk::kSettings ? bySetting[(size_t) setting] : nullptr; }
    const std::vector<Knob*>& allKnobs() const { return knobs; }
    bool takeReport (pk::Report& r, int& whose);   // moves what happened since the last time into r. whose: which bench was open then
    std::atomic<int> loaded { 0 };   // goes up when the host has brought another state
    std::atomic<double> songBpm { 0.0 }, ownBpm { 104.0 };
    std::atomic<float> cpu { 0.0f };
    std::atomic<bool> songRuns { false };
    float windowScale = 1.0f;
    bool windowPanel = false;   // whether the modulators are open at the right side
    static juce::File folder();

private:
    static BusesProperties buses();
    void timerCallback() override;
    bool readState (const juce::var&, bool start);

    std::vector<Knob*> knobs;
    std::array<Knob*, pk::kSettings> bySetting {};
    std::array<int, pk::kSettings> touching {};   // how long until the hand is off this knob
    double rate = 0;

    using Piece = std::vector<float>;
    juce::CriticalSection keepLock;
    juce::SpinLock doorLock;
    // an engine and its pieces: kept (for saving, or for another sample rate), waiting to be taken, in use, and used up
    struct Side
    {
        ~Side() { pk::Synth::free (synth); for (auto* list : { &door, &used, &done }) for (auto* p : *list) delete p; }
        pk::Synth* synth = nullptr;
        std::array<Piece, pk::kPieces> kept;
        std::array<Piece*, pk::kPieces> door {}, used {}, done {};
        std::array<float, pk::kSettings> sent {};
        int waySent = -1;
        float gain = 0;   // on its way between 0 and 1, so nothing clicks
        int wipe = 0;     // parts that still have to be wiped after it went silent
        void take();
    };
    Side stage, bench;
    void setPiece (Side&, int part, std::vector<float>);
    void bringPieces (Side&);
    // plays one side for so many samples, if it is or gets audible. sound (l, r) fills both. false: it was silent
    template <typename Sound> bool sideFor (Side&, bool open, int len, Sound&&);
    float fadeFrom = 1, fadeTo = 1;
    void fade (float* x, int len) const;

    std::array<std::atomic<float>, pk::kSettings> benchValue;
    std::atomic<int> benchMode { closed };
    int benchWas = closed;
    bool alone = false;

    juce::String snapshot, pageName { "ensemble" };
    int way = 0;
    std::atomic<int> wayNow { 0 };

    juce::AbstractFifo commandFifo { 256 };
    std::array<Command, 256> commands;
    juce::SpinLock reportLock;
    pk::Report shared;
    int sharedBench = closed;
    float wheelSeen = -1, wheelHeard = -1;
    juce::AudioBuffer<float> aside, benchOut;
    juce::AudioProcessLoadMeasurer load;

    JUCE_DECLARE_NON_COPYABLE_WITH_LEAK_DETECTOR (PerkiestraProcessor)
};
