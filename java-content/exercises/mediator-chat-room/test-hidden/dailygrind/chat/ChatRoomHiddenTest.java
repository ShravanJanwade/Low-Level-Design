package dailygrind.chat;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("ChatRoom, hidden cases")
class ChatRoomHiddenTest {
    @Test
    @DisplayName("a member who left cannot send")
    void leaverCannotSend() {
        ChatRoom room = new ChatRoom();
        Member cai = room.join("Cai");
        room.join("Ana");
        room.leave(cai);
        assertThrows(IllegalStateException.class, () -> cai.send("still here?"));
    }

    @Test
    @DisplayName("messages arrive in the order they were sent")
    void messagesKeepTheirOrder() {
        ChatRoom room = new ChatRoom();
        Member ana = room.join("Ana");
        Member ben = room.join("Ben");
        ana.send("one");
        ana.send("two");
        ana.sendTo("Ben", "three");
        assertEquals(List.of("Ana: one", "Ana: two", "Ana (direct): three"), ben.inbox());
    }

    @Test
    @DisplayName("someone who joins later does not get earlier messages")
    void lateJoinerStartsEmpty() {
        ChatRoom room = new ChatRoom();
        Member ana = room.join("Ana");
        ana.send("before you came");
        Member ben = room.join("Ben");
        assertEquals(List.of(), ben.inbox());
    }

    @Test
    @DisplayName("the only member in the room can send without error, and nobody receives it")
    void aloneInTheRoom() {
        ChatRoom room = new ChatRoom();
        Member ana = room.join("Ana");
        ana.send("anyone?");
        assertEquals(List.of(), ana.inbox());
    }

    @Test
    @DisplayName("a name is free again once its member has left")
    void nameIsFreedOnLeave() {
        ChatRoom room = new ChatRoom();
        room.leave(room.join("Ana"));
        assertEquals("Ana", room.join("Ana").name());
    }
}
