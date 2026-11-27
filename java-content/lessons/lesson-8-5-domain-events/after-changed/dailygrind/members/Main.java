package dailygrind.members;

/** The composition root: wires the bus and its listeners, then signs up two members. */
public class Main {
    public static void main(String[] args) {
        EventBus bus = new EventBus(Main::reportFailure);
        WelcomeMailer mailer = new WelcomeMailer();
        RewardsWallet rewards = new RewardsWallet();
        NewsletterList newsletter = new NewsletterList();
        bus.subscribe(MemberJoined.class, mailer::onMemberJoined);
        bus.subscribe(MemberJoined.class, rewards::onMemberJoined);
        bus.subscribe(MemberJoined.class, newsletter::onMemberJoined);
        MembershipService members = new MembershipService(bus);

        String maya = members.join("Maya", "maya@example.com");
        String sam = members.join("Sam", "sam@example.com");

        mailer.sent().forEach(System.out::println);
        System.out.println(maya + " rewards: " + rewards.rewardsOf(maya));
        System.out.println(sam + " rewards: " + rewards.rewardsOf(sam));
        System.out.println("Newsletter: " + newsletter.emails());
    }

    private static void reportFailure(DomainEvent event, RuntimeException e) {
        System.out.println("A listener failed on " + event + ": " + e.getMessage());
    }
}
