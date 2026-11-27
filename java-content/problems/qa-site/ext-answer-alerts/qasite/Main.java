package qasite;

import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;
import qasite.model.QuestionSummary;
import qasite.model.SortOrder;
import qasite.model.VoteType;
import qasite.service.Inbox;
import qasite.service.QaSite;
import qasite.strategy.StandardReputation;

/** Runs every part: questions, answers, votes and reputation, then tag searches and answers ranked by votes. */
public final class Main {
    public static void main(String[] args) {
        ManualClock clock = new ManualClock(Instant.parse("2026-03-02T09:00:00Z"));
        QaSite site = new QaSite(new StandardReputation(), clock);
        Inbox inbox = new Inbox();
        site.addListener(inbox);
        String ana = site.addUser("Ana");
        String ben = site.addUser("Ben");
        String cy = site.addUser("Cy");
        String dee = site.addUser("Dee");
        String eve = site.addUser("Eve");

        String map = site.ask(ana, "Why is my HashMap empty?", "The key is gone.", Set.of("java", "collections"));
        clock.advance(Duration.ofMinutes(10));
        String deadlock = site.ask(ben, "How do I stop two threads deadlocking?", "Two transfers lock each other.", Set.of("java", "concurrency"));
        clock.advance(Duration.ofMinutes(10));
        site.ask(cy, "How do I read a CSV file?", "In a script.", Set.of("python"));
        clock.advance(Duration.ofMinutes(10));
        String locks = site.ask(dee, "When should I use ReentrantLock?", "Or synchronized?", Set.of("java", "concurrency", "locks"));
        upVotes(site, map, ben, cy);
        upVotes(site, deadlock, ana, cy, dee);
        upVotes(site, locks, ana, ben);

        String order = site.answer(cy, deadlock, "Take the locks in one fixed order.");
        String timeout = site.answer(dee, deadlock, "Use tryLock with a timeout.");
        String oneLock = site.answer(eve, deadlock, "Never hold two locks at once.");
        upVotes(site, order, ana, dee);
        upVotes(site, oneLock, ana);
        site.accept(ben, timeout);

        System.out.println("Search [java] by votes: " + withScores(site.search(Set.of("java"), SortOrder.VOTES)));
        System.out.println("Search [java, concurrency], newest first: " + ids(site.search(Set.of("Java", "concurrency"), SortOrder.NEWEST)));
        System.out.println("Every question by votes: " + ids(site.search(Set.of(), SortOrder.VOTES)));
        System.out.println("Answers to " + deadlock + " by votes: " + site.answersByVotes(deadlock)
                + ", with " + timeout + " accepted");
        System.out.println("Reputation: " + List.of(ana, ben, cy, dee, eve).stream()
                .map(id -> id + " " + site.reputation(id))
                .collect(Collectors.joining(", ")));
        System.out.println("Ben's inbox: " + inbox.messagesFor(ben));
    }

    private static void upVotes(QaSite site, String postId, String... voters) {
        for (String voter : voters) {
            site.vote(voter, postId, VoteType.UP);
        }
    }

    private static String withScores(List<QuestionSummary> found) {
        return found.stream().map(q -> q.id() + " (" + q.score() + ")").collect(Collectors.joining(", "));
    }

    private static String ids(List<QuestionSummary> found) {
        return found.stream().map(QuestionSummary::id).collect(Collectors.joining(", "));
    }
}
