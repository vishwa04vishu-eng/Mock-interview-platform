package com.interview.platform.service;

import com.google.cloud.firestore.Firestore;
import com.google.cloud.firestore.QueryDocumentSnapshot;
import com.interview.platform.dto.*;
import com.interview.platform.exception.BusinessException;
import com.interview.platform.exception.ResourceNotFoundException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.concurrent.ExecutionException;
import java.util.stream.Collectors;

@Service
@Slf4j
public class FirestoreService {

    private final Firestore firestore;
    private final MLIntegrationService mlIntegrationService;

    public FirestoreService(Firestore firestore, MLIntegrationService mlIntegrationService) {
        this.firestore = firestore;
        this.mlIntegrationService = mlIntegrationService;
    }

    // ============ USER OPERATIONS ============

    public Map<String, Object> createUser(String email, String name, String passwordHash) throws ExecutionException, InterruptedException {
        try {
            // Check if user exists
            var existing = firestore.collection("users").whereEqualTo("email", email).get().get();
            if (!existing.isEmpty()) {
                throw new BusinessException("User already exists with email: " + email);
            }

            Map<String, Object> userData = new HashMap<>();
            userData.put("email", email);
            userData.put("name", name);
            userData.put("password", passwordHash);
            userData.put("createdAt", new Date());
            userData.put("totalInterviews", 0);
            userData.put("bestScore", 0.0);

            var docRef = firestore.collection("users").document();
            docRef.set(userData).get();
            
            userData.put("id", docRef.getId());
            log.info("User created: {}", email);
            return userData;
        } catch (ExecutionException | InterruptedException e) {
            log.error("Error creating user: {}", e.getMessage());
            throw e;
        }
    }

    public Map<String, Object> getUser(String email) throws ExecutionException, InterruptedException {
        var users = firestore.collection("users").whereEqualTo("email", email).get().get();
        if (users.isEmpty()) {
            throw new ResourceNotFoundException("User not found: " + email);
        }
        
        QueryDocumentSnapshot userDoc = users.getDocuments().get(0);
        Map<String, Object> userData = userDoc.getData();
        userData.put("id", userDoc.getId());
        return userData;
    }

    public Map<String, Object> getUserByEmail(String email) throws ExecutionException, InterruptedException {
        return getUser(email);
    }

    public Map<String, Object> getUserById(String userId) throws ExecutionException, InterruptedException {
        var doc = firestore.collection("users").document(userId).get().get();
        if (!doc.exists()) {
            throw new ResourceNotFoundException("User not found with ID: " + userId);
        }
        
        Map<String, Object> userData = doc.getData();
        userData.put("id", doc.getId());
        return userData;
    }

    // ============ QUESTION OPERATIONS ============

    public List<Map<String, Object>> getAllQuestions() throws ExecutionException, InterruptedException {
        var snapshot = firestore.collection("questions").get().get();
        return snapshot.getDocuments().stream()
                .map(doc -> {
                    Map<String, Object> data = doc.getData();
                    data.put("id", doc.getId());
                    return data;
                })
                .collect(Collectors.toList());
    }

    public Map<String, Object> getQuestion(String questionId) throws ExecutionException, InterruptedException {
        var doc = firestore.collection("questions").document(questionId).get().get();
        if (!doc.exists()) {
            throw new ResourceNotFoundException("Question not found: " + questionId);
        }
        
        Map<String, Object> data = doc.getData();
        data.put("id", doc.getId());
        return data;
    }

    // ============ ANSWER OPERATIONS ============

    public Map<String, Object> submitAnswer(String userId, String questionId, String answerText) 
            throws ExecutionException, InterruptedException {
        
        try {
            // Get question
            Map<String, Object> question = getQuestion(questionId);
            
            // Extract features (9-element array)
            double[] features = extractFeatures(answerText, (String) question.get("questionText"));
            
            // Call ML API for scoring
            Double score = mlIntegrationService.getPredictionScore(features);
            if (score == null) {
                score = 5.0;
            }
            
            // Generate feedback
            String feedback = generateFeedback(score);
            
            // Create answer document
            Map<String, Object> answerData = new HashMap<>();
            answerData.put("userId", userId);
            answerData.put("questionId", questionId);
            answerData.put("answerText", answerText);
            answerData.put("score", score);
            answerData.put("feedback", feedback);
            answerData.put("mlFeatures", Arrays.toString(features));
            answerData.put("submittedAt", new Date());
            
            var docRef = firestore.collection("answers").document();
            docRef.set(answerData).get();
            
            // Update user's interview stats
            updateUserStats(userId, score);
            
            answerData.put("id", docRef.getId());
            log.info("Answer submitted for user: {} with score: {}", userId, score);
            return answerData;
        } catch (ExecutionException | InterruptedException e) {
            log.error("Error submitting answer: {}", e.getMessage());
            throw e;
        }
    }

    public List<Map<String, Object>> getUserAnswers(String userId) throws ExecutionException, InterruptedException {
        var snapshot = firestore.collection("answers")
                .whereEqualTo("userId", userId)
                .orderBy("submittedAt", com.google.cloud.firestore.Query.Direction.DESCENDING)
                .get()
                .get();
        
        return snapshot.getDocuments().stream()
                .map(doc -> {
                    Map<String, Object> data = doc.getData();
                    data.put("id", doc.getId());
                    return data;
                })
                .collect(Collectors.toList());
    }

    public Map<String, Object> getAnswer(String answerId) throws ExecutionException, InterruptedException {
        var doc = firestore.collection("answers").document(answerId).get().get();
        if (!doc.exists()) {
            throw new ResourceNotFoundException("Answer not found: " + answerId);
        }
        
        Map<String, Object> data = doc.getData();
        data.put("id", doc.getId());
        return data;
    }

    // ============ HELPER METHODS ============

    private double[] extractFeatures(String answerText, String questionText) {
        double[] features = new double[9];
        
        features[0] = calculateSemanticSimilarity(answerText, questionText);
        features[1] = calculateKeywordMatching(answerText);
        features[2] = calculateBM25Score(answerText);
        features[3] = calculateStructure(answerText);
        features[4] = calculateSentiment(answerText);
        features[5] = calculateWordNormalization(answerText);
        features[6] = hasExamples(answerText) ? 1.0 : 0.0;
        features[7] = hasNumbers(answerText) ? 1.0 : 0.0;
        features[8] = calculateKeywordDensity(answerText);
        
        return features;
    }

    private double calculateSemanticSimilarity(String answer, String question) {
        String[] answerWords = answer.toLowerCase().split("\\s+");
        String[] questionWords = question.toLowerCase().split("\\s+");
        
        long matching = Arrays.stream(answerWords)
                .filter(word -> Arrays.asList(questionWords).contains(word))
                .count();
        
        return Math.min(1.0, (double) matching / Math.max(answerWords.length, questionWords.length));
    }

    private double calculateKeywordMatching(String answer) {
        String lowerAnswer = answer.toLowerCase();
        String[] keywords = {"implementation", "solution", "algorithm", "approach", "design", 
                           "optimize", "efficient", "complexity", "data structure", "edge case"};
        
        long count = Arrays.stream(keywords)
                .filter(lowerAnswer::contains)
                .count();
        
        return Math.min(1.0, count / 10.0);
    }

    private double calculateBM25Score(String answer) {
        return Math.min(1.0, answer.length() / 500.0);
    }

    private double calculateStructure(String answer) {
        long sentenceCount = answer.split("[.!?]+").length;
        return Math.min(1.0, sentenceCount / 10.0);
    }

    private double calculateSentiment(String answer) {
        String lowerAnswer = answer.toLowerCase();
        long positiveWords = Arrays.stream(new String[]{"good", "better", "best", "excellent", "great"})
                .filter(lowerAnswer::contains)
                .count();
        long negativeWords = Arrays.stream(new String[]{"bad", "poor", "wrong", "fail"})
                .filter(lowerAnswer::contains)
                .count();
        
        return Math.min(1.0, (double) (positiveWords - negativeWords) / 5.0);
    }

    private double calculateWordNormalization(String answer) {
        double avgWordLength = Arrays.stream(answer.split("\\s+"))
                .mapToInt(String::length)
                .average()
                .orElse(0);
        
        return Math.min(1.0, avgWordLength / 10.0);
    }

    private boolean hasExamples(String answer) {
        return answer.toLowerCase().matches(".*\\b(example|instance|for example|e\\.g\\.|such as)\\b.*");
    }

    private boolean hasNumbers(String answer) {
        return answer.matches(".*\\d+.*");
    }

    private double calculateKeywordDensity(String answer) {
        String lowerAnswer = answer.toLowerCase();
        String[] mainKeywords = {"code", "function", "variable", "return", "process", "system"};
        
        long keywordCount = Arrays.stream(mainKeywords)
                .map(kw -> countOccurrences(lowerAnswer, kw))
                .reduce(0L, Long::sum);
        
        long totalWords = answer.split("\\s+").length;
        return totalWords > 0 ? Math.min(1.0, (double) keywordCount / totalWords) : 0.0;
    }

    private long countOccurrences(String text, String word) {
        return text.split(word, -1).length - 1;
    }

    private String generateFeedback(double score) {
        if (score >= 8.0) return "Excellent! Your answer demonstrates deep understanding and comprehensive coverage of the topic.";
        if (score >= 6.0) return "Good! Your answer covers the main points well. Consider adding more examples and edge cases.";
        if (score >= 4.0) return "Fair. Your answer touches on relevant points. Try to be more structured and provide concrete examples.";
        if (score >= 2.0) return "Needs improvement. Please elaborate more and focus on key concepts and implementation details.";
        return "Please reconsider your approach. Study the topic more thoroughly and try again.";
    }

    private void updateUserStats(String userId, double score) throws ExecutionException, InterruptedException {
        try {
            var userRef = firestore.collection("users").document(userId);
            var userData = userRef.get().get();
            
            if (userData.exists()) {
                double currentBest = userData.getDouble("bestScore");
                int interviews = userData.getLong("totalInterviews").intValue();
                
                Map<String, Object> updates = new HashMap<>();
                updates.put("totalInterviews", interviews + 1);
                if (score > currentBest) {
                    updates.put("bestScore", score);
                }
                
                userRef.update(updates).get();
            }
        } catch (Exception e) {
            log.warn("Could not update user stats: {}", e.getMessage());
        }
    }
}
