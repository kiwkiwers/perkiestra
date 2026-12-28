#pragma once
#include <juce_audio_utils/juce_audio_utils.h>
#include "../engine/Synth.h"
#include "Knobs.h"

// Between the host and the engine. Three threads meet here: the window's (it writes pieces and commands), the audio one (it takes them, and never waits
// for anybody), and whoever the host uses to save and to load.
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
    struct Command { enum What { hit, rollOn, press, rollOff, alone, hush } what; int seat = 0, stroke = 0, before = 0; float force = 0, tone = 0; };
    void command (const Command&);
    void setPiece (int part, std::vector<float>);
    void setWay (int);
    int getWay() const { return way; }
    void setWindow (const juce::String& snapshot, const juce::String& page);
    juce::String getSnapshot() const;
    juce::String getPage() const;
    void setFromWindow (int setting, float value, bool many);
    Knob* knobFor (int setting) const { return setting >= 0 && setting < pk::kSettings ? bySetting[(size_t) setting] : nullptr; }
    const std::vector<Knob*>& allKnobs() const { return knobs; }
    bool takeReport (pk::Report&);   // moves what happened since the last time into r
    std::atomic<int> loaded { 0 };   // goes up when the host has brought another state
    std::atomic<double> songBpm { 0.0 }, ownBpm { 104.0 };
    std::atomic<float> cpu { 0.0f };
    float windowScale = 1.0f;
    static juce::File folder();

private:
    static BusesProperties buses();
    void timerCallback() override;
    void bringPieces (bool all);
    bool readState (const juce::var&, bool start);

    std::vector<Knob*> knobs;
    std::array<Knob*, pk::kSettings> bySetting {};
    std::array<float, pk::kSettings> sent {};
    std::array<int, pk::kSettings> touching {};   // how long until the hand is off this knob
    pk::Synth* synth = nullptr;
    double rate = 0;

    // pieces: kept for saving, waiting to be taken, in use, and used up
    using Piece = std::vector<float>;
    juce::CriticalSection keepLock;
    std::array<Piece, pk::kPieces> kept;
    juce::String snapshot, pageName { "ensemble" };
    int way = 0;
    std::atomic<int> wayNow { 0 };
    int waySent = -1;
    juce::SpinLock doorLock;
    std::array<Piece*, pk::kPieces> door {}, used {}, done {};

    juce::AbstractFifo commandFifo { 256 };
    std::array<Command, 256> commands;
    juce::SpinLock reportLock;
    pk::Report shared;
    float wheelSeen = -1, wheelHeard = -1;
    juce::AudioBuffer<float> aside;
    juce::AudioProcessLoadMeasurer load;

    JUCE_DECLARE_NON_COPYABLE_WITH_LEAK_DETECTOR (PerkiestraProcessor)
};
