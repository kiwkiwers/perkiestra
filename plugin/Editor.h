#pragma once
#include "Processor.h"

// Gives a press of the space bar to the host, because the web view would otherwise swallow it (HostKeys.cpp)
void passSpaceToHost (void* windowHandle);
// Starts a real file drag that any program can accept. The mouse button is already down (HostKeys.cpp)
bool dragFileOut (const juce::File&);

// The window: a web view with the page in ui/, and the words that go back and forth.
class PerkiestraEditor final : public juce::AudioProcessorEditor, private juce::Timer
{
public:
    explicit PerkiestraEditor (PerkiestraProcessor&);
    ~PerkiestraEditor() override;
    void resized() override;
    void paint (juce::Graphics&) override;

private:
    using Web = juce::WebBrowserComponent;
    static Web::Options options (PerkiestraEditor&);
    static std::optional<Web::Resource> resource (const juce::String& path);
    void heard (const juce::var&);
    void begin();
    void setPanel (bool open);   // the modulators beside the page: the window grows and shrinks to the right
    void limits();
    int across() const;          // how wide the page is, in its own units
    void timerCallback() override;

    PerkiestraProcessor& proc;
    std::unique_ptr<Web> web;
    pk::Report report;
    std::array<float, pk::kSettings> told;   // what the page knows of every setting
    int seen = 0;
    bool awake = false;
    int sleep = 0;
    bool ran = false;   // whether the page knows that the song runs
    juce::Point<int> first;
    float before = 0;   // how large everything was before the panel opened, if it had to shrink for it

    JUCE_DECLARE_NON_COPYABLE_WITH_LEAK_DETECTOR (PerkiestraEditor)
};
