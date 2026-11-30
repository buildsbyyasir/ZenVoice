// PCM WAV inspection engine for the ZenVoice audio workflow.
// Supports uncompressed 16-bit PCM WAV. This is signal-level analysis, not speech recognition.
// Build: g++ -std=c++20 -O2 -Wall -Wextra -pedantic wav_analyzer.cpp -o wav_analyzer
// Run:   ./wav_analyzer recording.wav
#include <iterator>
#include <cmath>
#include <cstdint>
#include <fstream>
#include <iostream>
#include <string>
#include <vector>

static std::uint16_t u16(const std::vector<unsigned char>& b, std::size_t p) {
    return static_cast<std::uint16_t>(b[p] | (b[p + 1] << 8));
}
static std::uint32_t u32(const std::vector<unsigned char>& b, std::size_t p) {
    return static_cast<std::uint32_t>(b[p] | (b[p + 1] << 8) | (b[p + 2] << 16) | (b[p + 3] << 24));
}
int main(int argc, char** argv) {
    if (argc != 2) { std::cerr << "Usage: wav_analyzer <file.wav>\n"; return 2; }
    std::ifstream in(argv[1], std::ios::binary);
    if (!in) { std::cerr << "Cannot open audio file\n"; return 2; }
    std::vector<unsigned char> b((std::istreambuf_iterator<char>(in)), {});
    if (b.size() < 44 || std::string(b.begin(), b.begin() + 4) != "RIFF" ||
        std::string(b.begin() + 8, b.begin() + 12) != "WAVE") {
        std::cerr << "Invalid RIFF/WAVE file\n"; return 1;
    }
    std::uint16_t format = 0, channels = 0, bits = 0;
    std::uint32_t sampleRate = 0, dataSize = 0;
    std::size_t dataStart = 0;
    for (std::size_t p = 12; p + 8 <= b.size();) {
        const std::string id(b.begin() + static_cast<long>(p), b.begin() + static_cast<long>(p + 4));
        const auto size = u32(b, p + 4);
        const std::size_t body = p + 8;
        if (body + size > b.size()) { std::cerr << "Truncated WAV chunk\n"; return 1; }
        if (id == "fmt " && size >= 16) {
            format = u16(b, body); channels = u16(b, body + 2);
            sampleRate = u32(b, body + 4); bits = u16(b, body + 14);
        } else if (id == "data") { dataStart = body; dataSize = size; }
        p = body + size + (size % 2);
    }
    if (format != 1 || bits != 16 || channels == 0 || sampleRate == 0 || dataStart == 0) {
        std::cerr << "Only 16-bit PCM WAV files are supported\n"; return 1;
    }
    const std::size_t sampleCount = dataSize / 2;
    if (sampleCount == 0) { std::cerr << "Audio contains no samples\n"; return 1; }
    long double sumSquares = 0;
    std::int32_t peak = 0;
    for (std::size_t i = 0; i < sampleCount; ++i) {
        const auto raw = u16(b, dataStart + i * 2);
        const auto sample = static_cast<std::int16_t>(raw);
        const auto magnitude = std::abs(static_cast<int>(sample));
        if (magnitude > peak) peak = magnitude;
        sumSquares += static_cast<long double>(sample) * sample;
    }
    const double rms = std::sqrt(static_cast<double>(sumSquares / sampleCount));
    const double duration = static_cast<double>(dataSize) / (sampleRate * channels * (bits / 8.0));
    std::cout << "Duration seconds: " << duration
              << "\nSample rate: " << sampleRate << " Hz"
              << "\nChannels: " << channels
              << "\nPeak amplitude: " << peak
              << "\nRMS amplitude: " << rms << '\n';
    return 0;
}
