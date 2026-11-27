package qasite;

import java.time.Instant;
import java.util.Set;
import qasite.exception.AlreadyVotedException;
import qasite.exception.NotAllowedException;
import qasite.model.QuestionSummary;
import qasite.model.VoteType;
import qasite.service.QaSite;

/** Runs part 1: one question, two answers and a round of votes, including two that are refused. */
public final class Main {
    public static void main(String[] args) {
        QaSite site = new QaSite(new ManualClock(Instant.parse("2026-03-02T09:00:00Z")));
        String ana = site.addUser("Ana");
        String ben = site.addUser("Ben");
        String cy = site.addUser("Cy");
        String dee = site.addUser("Dee");

        String question = site.ask(ana, "How do I stop two threads deadlocking?", "Two transfers lock each other.", Set.of("Java", " concurrency "));
        QuestionSummary asked = site.summary(question);
        System.out.println("Ana asked " + asked.id() + " \"" + asked.title() + "\" tagged " + asked.tags());
        String lockOrder = site.answer(ben, question, "Take the locks in one fixed order.");
        String timeout = site.answer(cy, question, "Use tryLock with a timeout and retry.");
        System.out.println("Ben answered " + lockOrder + ", Cy answered " + timeout);

        site.vote(dee, question, VoteType.UP);
        site.vote(dee, lockOrder, VoteType.UP);
        site.vote(cy, lockOrder, VoteType.UP);
        site.vote(ana, lockOrder, VoteType.UP);
        site.vote(ben, timeout, VoteType.DOWN);
        System.out.println("Scores: " + scores(site, question, lockOrder, timeout));

        refuse(() -> site.vote(ben, lockOrder, VoteType.UP));
        refuse(() -> site.vote(dee, lockOrder, VoteType.UP));
        site.vote(ben, timeout, VoteType.UP);
        System.out.println("Ben changes his vote on " + timeout + " to up: " + scores(site, question, lockOrder, timeout));
    }

    static String scores(QaSite site, String... postIds) {
        StringBuilder text = new StringBuilder();
        for (String postId : postIds) {
            text.append(text.length() == 0 ? "" : ", ").append(postId).append(' ').append(site.score(postId));
        }
        return text.toString();
    }

    static void refuse(Runnable vote) {
        try {
            vote.run();
        } catch (NotAllowedException | AlreadyVotedException refused) {
            System.out.println("Refused: " + refused.getMessage());
        }
    }
}
