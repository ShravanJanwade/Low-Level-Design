package dailygrind.chat;

/** A short morning in the staff chat. */
public class Main {
    public static void main(String[] args) {
        ChatRoom room = new ChatRoom();
        Member ana = room.join("Ana");
        Member ben = room.join("Ben");
        Member cai = room.join("Cai");

        ana.send("Milk delivery at 10");
        ben.sendTo("Ana", "I'll take it");
        room.leave(cai);
        ana.send("Thanks, Ben");

        System.out.println("Ana: " + ana.inbox());
        System.out.println("Ben: " + ben.inbox());
        System.out.println("Cai: " + cai.inbox());
    }
}
