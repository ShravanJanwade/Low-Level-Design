package dailygrind.chat;

/** The staff chat: members talk only to the room, and the room decides who receives what. */
public final class ChatRoom {
    /** Adds a member with a name nobody in the room has yet, and returns them. */
    public Member join(String name) {
        throw new UnsupportedOperationException("Create a Member for this room and remember it by name");
    }

    /** Takes a member out of the room: they receive nothing more and can send nothing more. */
    public void leave(Member member) {
        throw new UnsupportedOperationException("Forget the member");
    }

    /** Delivers a message from one member to every other member in the room. */
    void broadcast(Member from, String text) {
        throw new UnsupportedOperationException("Deliver the message to everyone except the sender");
    }

    /** Delivers a message to the one member with the given name. */
    void direct(Member from, String toName, String text) {
        throw new UnsupportedOperationException("Deliver the message to one member");
    }
}
