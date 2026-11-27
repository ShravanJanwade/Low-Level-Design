package qasite.service;

/** Told whenever someone answers a question that another user asked. */
@FunctionalInterface
public interface AnswerListener {
    void answered(String askerId, String questionId, String answerId);
}
