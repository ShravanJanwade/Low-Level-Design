package inmemorypubsub.service;

import inmemorypubsub.model.Message;
import inmemorypubsub.repository.OffsetStore;
import inmemorypubsub.strategy.PartitionAssignor;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.SortedSet;
import java.util.TreeSet;

/** The members of one group reading one topic: who reads which partition, and where the group has got to. */
final class ConsumerGroup {
    private final String name;
    private final Topic topic;
    private final OffsetStore offsets;
    private final PartitionAssignor assignor;
    private final SortedSet<String> members = new TreeSet<>();
    private Map<String, List<Integer>> assignment = Map.of();

    ConsumerGroup(String name, Topic topic, OffsetStore offsets, PartitionAssignor assignor) {
        this.name = name;
        this.topic = topic;
        this.offsets = offsets;
        this.assignor = assignor;
    }

    void join(String member) {
        if (members.contains(member)) {
            throw new IllegalArgumentException(member + " is already in group " + name);
        }
        SortedSet<String> next = new TreeSet<>(members);
        next.add(member);
        assignment = deal(next);
        members.add(member);
    }

    void leave(String member) {
        checkMember(member);
        SortedSet<String> next = new TreeSet<>(members);
        next.remove(member);
        assignment = deal(next);
        members.remove(member);
    }

    List<Integer> assignment(String member) {
        checkMember(member);
        return assignment.get(member);
    }

    /** Up to max messages from the member's partitions, lowest partition first, moving the group's positions. */
    List<Message> poll(String member, int max) {
        if (max < 1) {
            throw new IllegalArgumentException("Poll for at least one message, got " + max);
        }
        checkMember(member);
        List<Message> batch = new ArrayList<>();
        for (int partition : assignment.get(member)) {
            if (batch.size() == max) {
                break;
            }
            long from = offsets.position(name, topic.name(), partition);
            List<Message> read = topic.partition(partition).read(from, max - batch.size());
            offsets.save(name, topic.name(), partition, from + read.size());
            batch.addAll(read);
        }
        return List.copyOf(batch);
    }

    /** The offset the group reads next in the partition, whichever member reads it. */
    long position(int partition) {
        topic.partition(partition);
        return offsets.position(name, topic.name(), partition);
    }

    private void checkMember(String member) {
        if (!members.contains(member)) {
            throw new IllegalStateException(member + " is not in group " + name);
        }
    }

    /** Asks the assignor to deal the partitions, and checks that each one went to exactly one member. */
    private Map<String, List<Integer>> deal(SortedSet<String> next) {
        if (next.isEmpty()) {
            return Map.of();
        }
        Map<String, List<Integer>> dealt = assignor.assign(List.copyOf(next), topic.partitionCount());
        Map<String, List<Integer>> checked = new HashMap<>();
        Set<Integer> seen = new HashSet<>();
        for (String member : next) {
            List<Integer> partitions = dealt.getOrDefault(member, List.of()).stream().sorted().toList();
            partitions.forEach(p -> {
                if (p < 0 || p >= topic.partitionCount() || !seen.add(p)) {
                    throw new IllegalStateException("The assignor gave out partition " + p + " twice or out of range");
                }
            });
            checked.put(member, partitions);
        }
        if (seen.size() != topic.partitionCount() || !next.containsAll(dealt.keySet())) {
            throw new IllegalStateException("The assignor must give every partition to one member of the group");
        }
        return Map.copyOf(checked);
    }
}
