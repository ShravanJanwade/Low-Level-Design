package dailygrind.chat;

import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Objects;

/** The staff chat: members talk only to the room, and the room decides who receives what. */
public final class ChatRoom {
    private final Map<String, Member> members = new LinkedHashMap<>();

    /** Adds a member with a name nobody in the room has yet, and returns them. */
    public Member join(String name) {
        Objects.requireNonNull(name, "name");
        if (members.containsKey(name)) {
            throw new IllegalArgumentException(name + " is already in the room");
        }
        Member member = new Member(name, this);
        members.put(name, member);
        return member;
    }

    /** Takes a member out of the room: they receive nothing more and can send nothing more. */
    public void leave(Member member) {
        requireInRoom(member);
        members.remove(member.name());
    }

    /** Delivers a message from one member to every other member in the room. */
    void broadcast(Member from, String text) {
        requireInRoom(from);
        for (Member member : members.values()) {
            if (member != from) {
                member.receive(from.name() + ": " + text);
            }
        }
    }

    /** Delivers a message to the one member with the given name. */
    void direct(Member from, String toName, String text) {
        requireInRoom(from);
        Member to = members.get(toName);
        if (to == null) {
            throw new IllegalArgumentException(toName + " is not in the room");
        }
        to.receive(from.name() + " (direct): " + text);
    }

    private void requireInRoom(Member member) {
        if (members.get(member.name()) != member) {
            throw new IllegalStateException(member.name() + " is not in the room");
        }
    }
}
