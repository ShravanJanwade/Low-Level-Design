package notification.model;

import java.util.Collections;
import java.util.EnumMap;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;

/** Someone who can be notified: an id, a name and an address for each channel they can be reached on. */
public record User(String id, String name, Map<ChannelType, String> addresses) {
    public User {
        Objects.requireNonNull(id, "id");
        Objects.requireNonNull(name, "name");
        EnumMap<ChannelType, String> copy = new EnumMap<>(ChannelType.class);
        copy.putAll(addresses);
        addresses = Collections.unmodifiableMap(copy);
    }

    /** The user's email address, phone number or device token for this channel, if they gave one. */
    public Optional<String> addressFor(ChannelType channel) {
        return Optional.ofNullable(addresses.get(channel));
    }
}
