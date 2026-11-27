package qasite;

import java.time.Instant;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;
import qasite.exception.NotAllowedException;
import qasite.model.VoteType;
import qasite.service.QaSite;
import qasite.strategy.StandardReputation;

/** Runs part 2: votes and an accepted answer earn reputation, and the asker changes her mind. */
public final class Main {
    public static void main(String[] args) {
        QaSite site = new QaSite(new StandardReputation(), new ManualClock(Instant.parse("2026-03-02T09:00:00Z")));
        String ana = site.addUser("Ana");
        String ben = site.addUser("Ben");
        String cy = site.addUser("Cy");
        String dee = site.addUser("Dee");
        List<String> everyone = List.of(ana, ben, cy, dee);

        String question = site.ask(ana, "How do I stop two threads deadlocking?", "Two transfers lock each other.", Set.of("java", "concurrency"));
        String lockOrder = site.answer(ben, question, "Take the locks in one fixed order.");
        String timeout = site.answer(cy, question, "Use tryLock with a timeout and retry.");
        site.vote(dee, question, VoteType.UP);
        site.vote(dee, lockOrder, VoteType.UP);
        site.vote(cy, lockOrder, VoteType.UP);
        site.vote(ben, timeout, VoteType.DOWN);
        System.out.println("After the votes: " + reputations(site, everyone));

        site.accept(ana, timeout);
        System.out.println("Ana accepts " + timeout + ": " + reputations(site, everyone));
        site.accept(ana, lockOrder);
        System.out.println("Ana accepts " + lockOrder + " instead: " + reputations(site, everyone));
        try {
            site.accept(ben, lockOrder);
        } catch (NotAllowedException refused) {
            System.out.println("Refused: " + refused.getMessage());
        }
        System.out.println("Accepted answer to " + question + ": " + site.acceptedAnswer(question).orElse("none"));
    }

    static String reputations(QaSite site, List<String> userIds) {
        return userIds.stream().map(id -> id + " " + site.reputation(id)).collect(Collectors.joining(", "));
    }
}
