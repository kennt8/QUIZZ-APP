import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  TextInput,
} from "react-native";
import { useState, useEffect } from "react";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { questions } from "@/data/questions";

export default function Quiz() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"preview" | "settings">("preview");
  const [quizQuestions, setQuizQuestions] = useState(questions);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [timerDuration, setTimerDuration] = useState(60); // seconds
  const [timerInput, setTimerInput] = useState("60");
  const [remainingTime, setRemainingTime] = useState(60);
  const [isTimerRunning, setIsTimerRunning] = useState(true);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingText, setEditingText] = useState("");

  const totalQuestions = quizQuestions.length;
  const currentQuestion = quizQuestions[currentIndex];
  const selected = currentQuestion ? answers[currentQuestion.id] ?? "" : "";
  const progress =
    totalQuestions > 0 ? ((currentIndex + 1) / totalQuestions) * 100 : 0;
  const isLast = currentIndex === totalQuestions - 1;

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60)
      .toString()
      .padStart(2, "0");
    const s = (seconds % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  const handleAnswer = (choice: string) => {
    if (!currentQuestion) return;
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: choice }));
  };

  const handleSubmit = () => {
    if (isSubmitted || totalQuestions === 0) return;
    setIsSubmitted(true);
    setIsTimerRunning(false);

    const finalScore = quizQuestions.reduce((acc: number, q) => {
      const userChoice = answers[q.id];
      if (!userChoice) return acc;
      const correct = Array.isArray(q.answer)
        ? q.answer.includes(userChoice)
        : userChoice === q.answer;
      return acc + (correct ? 1 : 0);
    }, 0);

    router.push(`/result?score=${finalScore}` as any);
  };

  const handleNext = () => {
    if (currentIndex < totalQuestions - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      handleSubmit();
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  useEffect(() => {
    if (!isTimerRunning || remainingTime <= 0) return;

    const intervalId = setInterval(() => {
      setRemainingTime((prev) => {
        if (prev <= 1) {
          clearInterval(intervalId);
          handleSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(intervalId);
  }, [isTimerRunning, remainingTime]);

  const handleStartEdit = (id: number, text: string) => {
    setEditingId(id);
    setEditingText(text);
  };

  const handleSaveEdit = () => {
    if (editingId === null) return;
    setQuizQuestions((prev) =>
      prev.map((q) =>
        q.id === editingId ? { ...q, question: editingText } : q
      )
    );
    setEditingId(null);
    setEditingText("");
  };

  const handleDeleteQuestion = (id: number) => {
    setQuizQuestions((prev) => {
      const updated = prev.filter((q) => q.id !== id);

      setAnswers((prevAns) => {
        const next = { ...prevAns };
        delete next[id];
        return next;
      });

      setCurrentIndex((prevIndex) => {
        if (updated.length === 0) return 0;
        return Math.min(prevIndex, updated.length - 1);
      });

      return updated;
    });
  };

  const handleAddQuestion = () => {
    setQuizQuestions((prev) => {
      const nextId =
        prev.length > 0 ? Math.max(...prev.map((q) => q.id)) + 1 : 1;
      return [
        ...prev,
        {
          id: nextId,
          type: "multiple",
          question: "New question",
          choices: {
            A: "Option A",
            B: "Option B",
            C: "Option C",
            D: "Option D",
          },
          answer: "A",
        },
      ];
    });
  };

  const handleTimerInputChange = (text: string) => {
    setTimerInput(text);
    const value = parseInt(text, 10);
    if (!isNaN(value) && value > 0) {
      setTimerDuration(value);
      setRemainingTime(value);
      setIsTimerRunning(true);
      setIsSubmitted(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      <View style={styles.tabBar}>
        <TouchableOpacity
          style={[
            styles.tab,
            activeTab === "preview" && styles.tabActive,
          ]}
          onPress={() => setActiveTab("preview")}
          activeOpacity={0.8}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "preview" && styles.tabTextActive,
            ]}
          >
            Preview Quiz
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.tab,
            activeTab === "settings" && styles.tabActive,
          ]}
          onPress={() => setActiveTab("settings")}
          activeOpacity={0.8}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "settings" && styles.tabTextActive,
            ]}
          >
            Quiz Settings
          </Text>
        </TouchableOpacity>
      </View>

      {activeTab === "preview" ? (
        totalQuestions === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>
              No quiz questions available. Add questions in Quiz Settings.
            </Text>
          </View>
        ) : (
          <>
            <View style={styles.header}>
              <View style={styles.headerRow}>
                <Text style={styles.progressText}>
                  {currentIndex + 1} of {totalQuestions}
                </Text>
                <Text style={styles.timerText}>{formatTime(remainingTime)}</Text>
              </View>
              <View style={styles.progressTrack}>
                <View style={[styles.progressFill, { width: `${progress}%` }]} />
              </View>
            </View>

            <ScrollView
              style={styles.scroll}
              contentContainerStyle={styles.scrollContent}
              showsVerticalScrollIndicator={false}
            >
              {currentQuestion && (
                <>
                  <Text style={styles.question}>{currentQuestion.question}</Text>

                  <View style={styles.choices}>
                    {Object.entries(currentQuestion.choices).map(
                      ([key, value]) => (
                        <TouchableOpacity
                          key={key}
                          style={[
                            styles.choice,
                            selected === key && styles.choiceSelected,
                          ]}
                          onPress={() => handleAnswer(key)}
                          activeOpacity={0.7}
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
                      )
                    )}
                  </View>
                </>
              )}
            </ScrollView>

            <View style={styles.footer}>
              <TouchableOpacity
                style={[
                  styles.navButton,
                  currentIndex === 0 && styles.navButtonDisabled,
                ]}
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
          </>
        )
      ) : (
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.settingsContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Quiz Timer (seconds)</Text>
            <TextInput
              style={styles.timerInput}
              keyboardType="numeric"
              value={timerInput}
              onChangeText={handleTimerInputChange}
              placeholder="Enter duration in seconds"
            />
            <Text style={styles.sectionSubtitle}>
              The timer will count down in Preview Quiz and automatically submit
              when it reaches zero.
            </Text>
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Quiz Items</Text>
              <TouchableOpacity
                style={styles.addButton}
                onPress={handleAddQuestion}
                activeOpacity={0.8}
              >
                <Text style={styles.addButtonText}>Add Question</Text>
              </TouchableOpacity>
            </View>

            {quizQuestions.map((q, index) => (
              <View key={q.id} style={styles.questionItem}>
                <Text style={styles.questionLabel}>Question {index + 1}</Text>
                {editingId === q.id ? (
                  <>
                    <TextInput
                      style={styles.questionInput}
                      value={editingText}
                      onChangeText={setEditingText}
                      multiline
                    />
                    <View style={styles.questionActions}>
                      <TouchableOpacity
                        style={[styles.smallButton, styles.saveButton]}
                        onPress={handleSaveEdit}
                        activeOpacity={0.8}
                      >
                        <Text style={styles.smallButtonText}>Save</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[styles.smallButton, styles.cancelButton]}
                        onPress={() => {
                          setEditingId(null);
                          setEditingText("");
                        }}
                        activeOpacity={0.8}
                      >
                        <Text style={styles.smallButtonText}>Cancel</Text>
                      </TouchableOpacity>
                    </View>
                  </>
                ) : (
                  <>
                    <Text style={styles.questionTextSettings}>
                      {q.question}
                    </Text>
                    <View style={styles.questionActions}>
                      <TouchableOpacity
                        style={styles.smallButton}
                        onPress={() => handleStartEdit(q.id, q.question)}
                        activeOpacity={0.8}
                      >
                        <Text style={styles.smallButtonText}>Edit</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[styles.smallButton, styles.deleteButton]}
                        onPress={() => handleDeleteQuestion(q.id)}
                        activeOpacity={0.8}
                      >
                        <Text style={styles.smallButtonText}>Delete</Text>
                      </TouchableOpacity>
                    </View>
                  </>
                )}
              </View>
            ))}
          </View>
        </ScrollView>
      )}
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
    paddingTop: 8,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  progressText: {
    fontSize: 14,
    fontWeight: "500",
    color: "#64748b",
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
  settingsContent: {
    padding: 24,
    paddingBottom: 32,
    gap: 24,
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
  tabBar: {
    flexDirection: "row",
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 8,
    backgroundColor: "#f8fafc",
    gap: 8,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: "#e2e8f0",
    alignItems: "center",
  },
  tabActive: {
    backgroundColor: "#4f46e5",
  },
  tabText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#475569",
  },
  tabTextActive: {
    color: "#fff",
  },
  section: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#0f172a",
    marginBottom: 8,
  },
  sectionSubtitle: {
    fontSize: 13,
    color: "#64748b",
    marginTop: 4,
  },
  timerInput: {
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 16,
    color: "#0f172a",
    backgroundColor: "#f8fafc",
  },
  timerText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#0f172a",
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  addButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: "#4f46e5",
  },
  addButtonText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#fff",
  },
  questionItem: {
    marginTop: 12,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: "#e5e7eb",
  },
  questionLabel: {
    fontSize: 13,
    fontWeight: "500",
    color: "#6b7280",
    marginBottom: 4,
  },
  questionTextSettings: {
    fontSize: 15,
    color: "#111827",
    marginBottom: 8,
  },
  questionInput: {
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 15,
    color: "#0f172a",
    backgroundColor: "#f9fafb",
    minHeight: 60,
    textAlignVertical: "top",
  },
  questionActions: {
    flexDirection: "row",
    gap: 8,
    marginTop: 8,
  },
  smallButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: "#e5e7eb",
  },
  saveButton: {
    backgroundColor: "#4f46e5",
  },
  cancelButton: {
    backgroundColor: "#9ca3af",
  },
  deleteButton: {
    backgroundColor: "#ef4444",
  },
  smallButtonText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#fff",
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
  },
  emptyStateText: {
    fontSize: 16,
    color: "#6b7280",
    textAlign: "center",
  },
});
