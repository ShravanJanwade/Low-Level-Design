package dailygrind.members;

import java.util.HashMap;
import java.util.Map;
import java.util.Objects;

/** Signs up loyalty members, then sends the welcome email and the welcome reward itself. */
public final class MembershipService {
    private final Map<String, String> memberIdByEmail = new HashMap<>();
    private final WelcomeMailer mailer;
    private final RewardsWallet rewards;
    private final NewsletterList newsletter;

    public MembershipService(
            WelcomeMailer mailer, RewardsWallet rewards, NewsletterList newsletter) {
        this.mailer = Objects.requireNonNull(mailer, "mailer");
        this.rewards = Objects.requireNonNull(rewards, "rewards");
        this.newsletter = Objects.requireNonNull(newsletter, "newsletter");
    }

    /** Saves the new member and returns an id such as M1. */
    public String join(String name, String email) {
        Objects.requireNonNull(name, "name");
        Objects.requireNonNull(email, "email");
        if (memberIdByEmail.containsKey(email)) {
            throw new IllegalArgumentException(email + " is already a member");
        }
        String memberId = "M" + (memberIdByEmail.size() + 1);
        memberIdByEmail.put(email, memberId);
        mailer.sendWelcome(name, email);
        rewards.addReward(memberId, "free cookie");
        newsletter.add(email);
        return memberId;
    }
}
