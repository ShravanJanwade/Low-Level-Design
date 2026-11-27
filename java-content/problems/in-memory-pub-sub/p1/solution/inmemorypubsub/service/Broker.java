package inmemorypubsub.service;

import inmemorypubsub.exception.TopicNotFoundException;
import inmemorypubsub.model.Message;
import java.time.Clock;
import java.time.Instant;
import java.util.HashMap;
import java.util.Map;
import java.util.Objects;

/** Holds topics and their partition logs: producers publish to it, and subscribers read at their own pace. */
public final class Broker {
    private final Clock clock;
    private final Map<String, Topic> topics = new HashMap<>();
    private final Map<GroupKey, ConsumerGroup> groups = new HashMap<>();

    public Broker(Clock clock) {
        this.clock = Objects.requireNonNull(clock, "clock");
    }

    /** Creates a topic with a fixed number of partitions. */
    public void createTopic(String name, int partitions) {
        requireName(name, "topic");
        if (partitions < 1) {
            throw new IllegalArgumentException("A topic needs at least one partition, got " + partitions);
        }
        if (topics.containsKey(name)) {
            throw new IllegalArgumentException("Topic " + name + " already exists");
        }
        topics.put(name, new Topic(name, partitions));
    }

    /** Appends the message to the partition its key maps to and returns it with its offset. */
    public Message publish(String topicName, String key, String value) {
        Objects.requireNonNull(value, "value");
        requireName(key, "key");
        Topic topic = topic(topicName);
        int partition = topic.partitionFor(key);
        PartitionLog log = topic.partition(partition);
        long offset = log.endOffset();
        Instant now = clock.instant();
        Message message = new Message(topic.name(), partition, offset, key, value, now);
        log.append(message);
        return message;
    }

    /** A new reader of every partition of the topic, starting at offset 0: a group of one. */
    public Consumer subscribe(String subscriber, String topicName) {
        requireName(subscriber, "subscriber");
        Topic topic = topic(topicName);
        GroupKey key = new GroupKey(subscriber, topic.name());
        if (groups.containsKey(key)) {
            throw new IllegalArgumentException(subscriber + " already reads " + topicName);
        }
        ConsumerGroup group = new ConsumerGroup(subscriber, topic);
        groups.put(key, group);
        return new Consumer(group);
    }

    /** How many messages the partition holds, which is the offset the next one will get. */
    public long endOffset(String topicName, int partition) {
        return topic(topicName).partition(partition).endOffset();
    }

    private Topic topic(String name) {
        Topic topic = topics.get(Objects.requireNonNull(name, "topic"));
        if (topic == null) {
            throw new TopicNotFoundException(name);
        }
        return topic;
    }

    private static void requireName(String name, String what) {
        Objects.requireNonNull(name, what);
        if (name.isBlank()) {
            throw new IllegalArgumentException("A " + what + " needs a name");
        }
    }

    /** A group reads one topic; the same name on another topic is a separate reader. */
    private record GroupKey(String group, String topic) {}
}
