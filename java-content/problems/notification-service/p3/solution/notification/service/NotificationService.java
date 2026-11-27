package notification.service;

import java.util.ArrayList;
import java.util.EnumMap;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import notification.channel.Channel;
import notification.exception.DeliveryException;
import notification.exception.MissingContactException;
import notification.model.ChannelType;
import notification.model.Message;
import notification.model.PublishResult;
import notification.model.User;

/** Sends messages to users through whichever channels it was given. It knows channels only by their interface. */
public final class NotificationService {
    private static final String NAME = "name";

    private final Map<ChannelType, Channel> channels = new EnumMap<>(ChannelType.class);
    private final Map<String, Template> templates = new HashMap<>();
    private final Map<String, Map<String, Subscription>> subscribers = new HashMap<>();

    public NotificationService(List<Channel> channels) {
        for (Channel channel : channels) {
            if (this.channels.putIfAbsent(channel.type(), channel) != null) {
                throw new IllegalArgumentException("Two channels for " + channel.type());
            }
        }
    }

    /** Sends the message to the user on one channel. */
    public void send(User user, Message message, ChannelType type) {
        Objects.requireNonNull(user, "user");
        Objects.requireNonNull(message, "message");
        channelFor(type).send(user, message);
    }

    /** The template every message on this topic is built from, replacing any earlier one. */
    public void defineTemplate(String topic, String subject, String body) {
        templates.put(requireTopic(topic), new Template(subject, body));
    }

    /** The user wants this topic's messages on these channels, replacing any earlier choice. */
    public void subscribe(User user, String topic, Set<ChannelType> chosen) {
        Subscription subscription = new Subscription(user, chosen);
        for (ChannelType type : subscription.channels()) {
            channelFor(type);
            if (user.addressFor(type).isEmpty()) {
                throw new MissingContactException(user.id(), type);
            }
        }
        subscribers.computeIfAbsent(requireTopic(topic), t -> new LinkedHashMap<>()).put(user.id(), subscription);
    }

    /** The user no longer wants this topic's messages. */
    public void unsubscribe(String userId, String topic) {
        Map<String, Subscription> topicSubscribers = subscribers.get(topic);
        if (topicSubscribers != null) {
            topicSubscribers.remove(userId);
        }
    }

    /**
     * Fills in the topic's template for each subscriber and sends it on each channel they chose, in order. A delivery
     * that still fails after its channel's retries is reported, and the rest go ahead.
     */
    public PublishResult publish(String topic, Map<String, String> values) {
        Template template = templateFor(topic, values);
        int delivered = 0;
        List<String> failures = new ArrayList<>();
        for (Subscription subscription : subscribers.getOrDefault(topic, Map.of()).values()) {
            User user = subscription.user();
            Message message = template.render(withName(values, user));
            for (ChannelType type : subscription.channels()) {
                try {
                    channelFor(type).send(user, message);
                    delivered++;
                } catch (DeliveryException failure) {
                    failures.add(user.id() + " by " + type + ": " + failure.getMessage());
                }
            }
        }
        return new PublishResult(delivered, failures);
    }

    /** The topic's template, after checking that every placeholder but {name} has a value, before anything is sent. */
    private Template templateFor(String topic, Map<String, String> values) {
        Template template = templates.get(topic);
        if (template == null) {
            throw new IllegalArgumentException("No template for topic " + topic);
        }
        for (String placeholder : template.placeholders()) {
            if (!placeholder.equals(NAME) && !values.containsKey(placeholder)) {
                throw new IllegalArgumentException("No value for {" + placeholder + "}");
            }
        }
        return template;
    }

    private static Map<String, String> withName(Map<String, String> values, User user) {
        Map<String, String> all = new HashMap<>(values);
        all.put(NAME, user.name());
        return all;
    }

    private static String requireTopic(String topic) {
        Objects.requireNonNull(topic, "topic");
        if (topic.isBlank()) {
            throw new IllegalArgumentException("A topic needs a name");
        }
        return topic;
    }

    private Channel channelFor(ChannelType type) {
        Channel channel = channels.get(Objects.requireNonNull(type, "type"));
        if (channel == null) {
            throw new IllegalArgumentException("This service has no " + type + " channel");
        }
        return channel;
    }
}
