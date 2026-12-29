#pragma once
#include <juce_audio_processors/juce_audio_processors.h>

// One setting the host can see and move. It keeps the number the way the window shows it (hertz, metres, degrees), so nothing is lost on the way.
class Knob final : public juce::AudioProcessorParameterWithID
{
public:
    enum Way { plain, middle, stretched, words, onOff };   // middle: from the middle to both sides. stretched: every doubling is as far as the last
    using Say = juce::String (*) (float);

    Knob (int settingToUse, const juce::String& idToUse, const juce::String& nameToUse, Way w, float low, float high, float standard, Say s, juce::StringArray list = {});

    float raw() const noexcept { return value.load (std::memory_order_relaxed); }
    float toNorm (float v) const noexcept;
    float toRaw (float n) const noexcept;
    void put (float v) { value.store (clean (v), std::memory_order_relaxed); }                 // quietly
    void tell (float v) { v = clean (v); setValueNotifyingHost (toNorm (v)); value.store (v); }   // and the host hears of it
    float clean (float v) const noexcept;
    void setStandard (float v) { standardValue = clean (v); put (v); }

    float getValue() const override { return toNorm (raw()); }
    void setValue (float n) override { value.store (toRaw (n), std::memory_order_relaxed); }
    float getDefaultValue() const override { return toNorm (standardValue); }
    int getNumSteps() const override;
    bool isDiscrete() const override { return kind == words || kind == onOff; }
    bool isBoolean() const override { return kind == onOff; }
    juce::StringArray getAllValueStrings() const override { return names; }
    juce::String getText (float n, int most) const override;
    float getValueForText (const juce::String& t) const override;

    const int setting;
    const Way kind;
    const float lo, hi;

private:
    const Say say;
    const juce::StringArray names;
    float standardValue;
    std::atomic<float> value;
};

// All of them. A host knows them by their ids, so these never change. The names are the ones in the window.
std::vector<std::unique_ptr<Knob>> makeKnobs();
