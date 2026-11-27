package dailygrind.members;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/** Holds each member's rewards, starting with a free cookie for joining. */
public final class RewardsWallet {
    private static final String WELCOME_REWARD = "free cookie";

    private final Map<String, List<String>> rewards = new HashMap<>();

    public void onMemberJoined(MemberJoined event) {
        rewards.computeIfAbsent(event.memberId(), id -> new ArrayList<>()).add(WELCOME_REWARD);
    }

    public List<String> rewardsOf(String memberId) {
        return List.copyOf(rewards.getOrDefault(memberId, List.of()));
    }
}
