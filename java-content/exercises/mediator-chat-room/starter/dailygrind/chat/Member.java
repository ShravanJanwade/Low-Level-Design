package dailygrind.chat;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

/** A staff member in the chat. Members know the room, never each other. */
public final class Member {
    private final String name;
    private final ChatRoom room;
    private final List<String> inbox = new ArrayList<>();

    /** Only the room creates members, through ChatRoom.join. */
    Member(String name, ChatRoom room) {
        this.name = Objects.requireNonNull(name, "name");
        this.room = Objects.requireNonNull(room, "room");
    }

    public String name() {
        return name;
    }

    /** Sends a message to everyone else in the room. */
    public void send(String text) {
        throw new UnsupportedOperationException("Hand the message to the room");
    }

    /** Sends a message to one member of the room, by name. */
    public void sendTo(String memberName, String text) {
        throw new UnsupportedOperationException("Hand the direct message to the room");
    }

    /** Called by the room to deliver a message. */
    void receive(String line) {
        inbox.add(line);
    }

    public List<String> inbox() {
        return List.copyOf(inbox);
    }
}
