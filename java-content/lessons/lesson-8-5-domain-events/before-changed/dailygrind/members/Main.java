package dailygrind.members;

/** Signs up two members and shows what each collaborator did. */
public class Main {
    public static void main(String[] args) {
        WelcomeMailer mailer = new WelcomeMailer();
        RewardsWallet rewards = new RewardsWallet();
        NewsletterList newsletter = new NewsletterList();
        MembershipService members = new MembershipService(mailer, rewards, newsletter);

        String maya = members.join("Maya", "maya@example.com");
        String sam = members.join("Sam", "sam@example.com");

        mailer.sent().forEach(System.out::println);
        System.out.println(maya + " rewards: " + rewards.rewardsOf(maya));
        System.out.println(sam + " rewards: " + rewards.rewardsOf(sam));
        System.out.println("Newsletter: " + newsletter.emails());
    }
}
