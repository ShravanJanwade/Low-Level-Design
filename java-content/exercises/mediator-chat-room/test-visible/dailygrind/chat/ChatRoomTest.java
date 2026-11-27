package dailygrind.chat;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("ChatRoom")
class ChatRoomTest {
    @Test
    @DisplayName("a message reaches everyone in the room except its sender")
    void broadcastSkipsTheSender() {
        ChatRoom room = new ChatRoom();
        Member ana = room.join("Ana");
        Member ben = room.join("Ben");
        Member cai = room.join("Cai");

        ana.send("Milk delivery at 10");

        assertEquals(List.of(), ana.inbox());
        assertEquals(List.of("Ana: Milk delivery at 10"), ben.inbox());
        assertEquals(List.of("Ana: Milk delivery at 10"), cai.inbox());
    }

    @Test
    @DisplayName("a direct message reaches only the member it names")
    void directMessageReachesOneMember() {
        ChatRoom room = new ChatRoom();
        Member ana = room.join("Ana");
        Member ben = room.join("Ben");
        Member cai = room.join("Cai");

        ben.sendTo("Ana", "I'll take it");

        assertEquals(List.of("Ben (direct): I'll take it"), ana.inbox());
        assertEquals(List.of(), cai.inbox());
    }

    @Test
    @DisplayName("two members cannot share a name")
    void namesAreUnique() {
        ChatRoom room = new ChatRoom();
        room.join("Ana");
        assertThrows(IllegalArgumentException.class, () -> room.join("Ana"));
    }

    @Test
    @DisplayName("a member who left receives nothing more")
    void leaverReceivesNothing() {
        ChatRoom room = new ChatRoom();
        Member ana = room.join("Ana");
        Member cai = room.join("Cai");

        room.leave(cai);
        ana.send("Thanks, everyone");

        assertEquals(List.of(), cai.inbox());
    }

    @Test
    @DisplayName("a direct message to someone not in the room is rejected")
    void directToAStrangerIsRejected() {
        ChatRoom room = new ChatRoom();
        Member ana = room.join("Ana");
        assertThrows(IllegalArgumentException.class, () -> ana.sendTo("Zed", "hello?"));
    }
}
