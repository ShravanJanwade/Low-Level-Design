public class Main {
    interface Mode {
        Mode volumeDown();

        Mode volumeUp();

        String incomingCall();
    }

    static final class Ring implements Mode {
        public Mode volumeDown() {
            return new Vibrate();
        }

        public Mode volumeUp() {
            return this;
        }

        public String incomingCall() {
            return "ring";
        }
    }

    static final class Vibrate implements Mode {
        public Mode volumeDown() {
            return new Silent();
        }

        public Mode volumeUp() {
            return new Ring();
        }

        public String incomingCall() {
            return "buzz";
        }
    }

    static final class Silent implements Mode {
        public Mode volumeDown() {
            return this;
        }

        public Mode volumeUp() {
            return new Vibrate();
        }

        public String incomingCall() {
            return "missed call";
        }
    }

    static final class Phone {
        private Mode mode = new Ring();

        void down() {
            mode = mode.volumeDown();
        }

        void up() {
            mode = mode.volumeUp();
        }

        String call() {
            return mode.incomingCall();
        }
    }

    public static void main(String[] args) {
        Phone phone = new Phone();
        phone.down();
        System.out.println(phone.call());
        phone.down();
        phone.down();
        System.out.println(phone.call());
        phone.up();
        System.out.println(phone.call());
    }
}
