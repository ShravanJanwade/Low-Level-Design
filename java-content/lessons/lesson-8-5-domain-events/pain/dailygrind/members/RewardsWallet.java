package dailygrind.members;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/** Holds each member's rewards. */
public final class RewardsWallet {
    private final Map<String, List<String>> rewards = new HashMap<>();

    public void addReward(String memberId, String reward) {
        rewards.computeIfAbsent(memberId, id -> new ArrayList<>()).add(reward);
    }

    public List<String> rewardsOf(String memberId) {
        return List.copyOf(rewards.getOrDefault(memberId, List.of()));
    }
}
