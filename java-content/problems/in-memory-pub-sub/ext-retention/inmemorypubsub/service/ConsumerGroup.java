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

/**
 * The members of one group reading one topic: who reads which partition, and where the group has
 * got to. Every method holds the group's lock, then at most one partition log's lock, in that order.
 */
final class ConsumerGroup {
    private final String name;
    private final Topic topic;
    private final OffsetStore offsets;
    private final PartitionAssignor assignor;
    private final SortedSet<String> members = new TreeSet<>(); // guarded by this
    private Map<String, List<Integer>> assignment = Map.of(); // guarded by this

    ConsumerGroup(String name, Topic topic, OffsetStore offsets, PartitionAssignor assignor) {
        this.name = name;
        this.topic = topic;
        this.offsets = offsets;
        this.assignor = assignor;
    }

    synchronized void join(String member) {
        if (members.contains(member)) {
            throw new IllegalArgumentException(member + " is already in group " + name);
        }
        SortedSet<String> next = new TreeSet<>(members);
        next.add(member);
        assignment = deal(next);
        members.add(member);
    }

    synchronized void leave(String member) {
        checkMember(member);
        SortedSet<String> next = new TreeSet<>(members);
        next.remove(member);
        assignment = deal(next);
        members.remove(member);
    }

    synchronized List<Integer> assignment(String member) {
        checkMember(member);
        return assignment.get(member);
    }

    /** Up to max messages from the member's partitions, lowest partition first, moving the group's positions. */
    synchronized List<Message> poll(String member, int max) {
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
            if (!read.isEmpty()) {
                offsets.save(name, topic.name(), partition, read.get(read.size() - 1).offset() + 1);
            }
            batch.addAll(read);
        }
        return List.copyOf(batch);
    }

    /** The offset the group reads next in the partition, whichever member reads it. */
    synchronized long position(int partition) {
        topic.partition(partition);
        return offsets.position(name, topic.name(), partition);
    }

    /** Moves the group's position in one of the member's partitions, so the next poll replays from there. */
    synchronized void seek(String member, int partition, long offset) {
        checkMember(member);
        if (!assignment.get(member).contains(partition)) {
            throw new IllegalStateException(member + " does not read partition " + partition + " of " + topic.name());
        }
        long end = topic.partition(partition).endOffset();
        if (offset < 0 || offset > end) {
            throw new IllegalArgumentException("Offset " + offset + " is outside 0 to " + end);
        }
        offsets.save(name, topic.name(), partition, offset);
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
