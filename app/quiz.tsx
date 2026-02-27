import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from "react-native";
import { useState, useRef } from "react";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { questions } from "@/data/questions";

export default function Quiz() {
  const router = useRouter();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState("");
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const answeredRef = useRef<Set<number>>(new Set());

  const currentQuestion = questions[currentIndex];
  const hasAnswered = currentQuestion.id in answers;
  const progress = ((currentIndex + 1) / questions.length) * 100;
  const isLast = currentIndex === questions.length - 1;

  const handleAnswer = (choice: string) => {
    if (answeredRef.current.has(currentQuestion.id)) return;
    answeredRef.current.add(currentQuestion.id);
    setSelected(choice);
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: choice }));

    const correct = Array.isArray(currentQuestion.answer)
      ? currentQuestion.answer.includes(choice)
      : choice === currentQuestion.answer;
    if (correct) setScore((s) => s + 1);
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setSelected("");
    } else {
      const finalScore = questions.reduce((acc: number, q) => {
        const userChoice = answers[q.id];
        if (!userChoice) return acc;
        const correct = Array.isArray(q.answer)
          ? q.answer.includes(userChoice)
          : userChoice === q.answer;
        return acc + (correct ? 1 : 0);
      }, 0);
      router.push(`/result?score=${finalScore}` as any);
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      setSelected(answers[questions[currentIndex - 1].id] ?? "");
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      <View style={styles.header}>
        <Text style={styles.progressText}>
          {currentIndex + 1} of {questions.length}
        </Text>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${progress}%` }]} />
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.question}>{currentQuestion.question}</Text>

        <View style={styles.choices}>
          {Object.entries(currentQuestion.choices).map(([key, value]) => (
            <TouchableOpacity
              key={key}
              style={[
                styles.choice,
                selected === key && styles.choiceSelected,
                hasAnswered && selected !== key && styles.choiceDisabled,
              ]}
              onPress={() => handleAnswer(key)}
              activeOpacity={0.7}
              disabled={hasAnswered}
            >
              <Text
                style={[
                  styles.choiceKey,
                  selected === key && styles.choiceKeySelected,
                ]}
              >
                {key}
              </Text>
              <Text
                style={[
                  styles.choiceText,
                  selected === key && styles.choiceTextSelected,
                ]}
              >
                {value}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.navButton, currentIndex === 0 && styles.navButtonDisabled]}
          onPress={handlePrevious}
          disabled={currentIndex === 0}
          activeOpacity={0.8}
        >
          <Text
            style={[
              styles.navButtonText,
              currentIndex === 0 && styles.navButtonTextDisabled,
            ]}
          >
            Previous
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.navButton, styles.navButtonPrimary]}
          onPress={handleNext}
          activeOpacity={0.8}
        >
          <Text style={styles.navButtonTextPrimary}>
            {isLast ? "Finish" : "Next"}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },
  header: {
    paddingHorizontal: 24,
    paddingBottom: 16,
  },
  progressText: {
    fontSize: 14,
    fontWeight: "500",
    color: "#64748b",
    marginBottom: 8,
  },
  progressTrack: {
    height: 6,
    backgroundColor: "#e2e8f0",
    borderRadius: 3,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#4f46e5",
    borderRadius: 3,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 24,
    paddingBottom: 32,
  },
  question: {
    fontSize: 20,
    fontWeight: "600",
    color: "#0f172a",
    lineHeight: 28,
    marginBottom: 24,
  },
  choices: {
    gap: 12,
  },
  choice: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#e2e8f0",
  },
  choiceSelected: {
    borderColor: "#4f46e5",
    backgroundColor: "#eef2ff",
  },
  choiceDisabled: {
    opacity: 0.7,
  },
  choiceKey: {
    fontSize: 15,
    fontWeight: "600",
    color: "#64748b",
    width: 28,
  },
  choiceKeySelected: {
    color: "#4f46e5",
  },
  choiceText: {
    flex: 1,
    fontSize: 16,
    color: "#334155",
  },
  choiceTextSelected: {
    color: "#0f172a",
    fontWeight: "500",
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 24,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "#e2e8f0",
    backgroundColor: "#fff",
  },
  navButton: {
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
    minWidth: 120,
    alignItems: "center",
    backgroundColor: "#f1f5f9",
  },
  navButtonDisabled: {
    opacity: 0.5,
  },
  navButtonPrimary: {
    backgroundColor: "#4f46e5",
  },
  navButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#475569",
  },
  navButtonTextDisabled: {
    color: "#94a3b8",
  },
  navButtonTextPrimary: {
    fontSize: 16,
    fontWeight: "600",
    color: "#fff",
  },
});
