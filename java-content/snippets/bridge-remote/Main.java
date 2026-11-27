public class Main {
    interface Device {
        String power();

        String volume(int level);
    }

    static final class Tv implements Device {
        public String power() {
            return "TV on";
        }

        public String volume(int level) {
            return "TV volume " + level;
        }
    }

    static final class Radio implements Device {
        public String power() {
            return "Radio on";
        }

        public String volume(int level) {
            return "Radio volume " + level;
        }
    }

    static class Remote {
        protected final Device device;

        Remote(Device device) {
            this.device = device;
        }

        String press() {
            return device.power();
        }
    }

    static final class MuteRemote extends Remote {
        MuteRemote(Device device) {
            super(device);
        }

        @Override
        String press() {
            return device.volume(0);
        }
    }

    public static void main(String[] args) {
        Remote basic = new Remote(new Radio());
        Remote fancy = new MuteRemote(new Tv());
        System.out.println(basic.press());
        System.out.println(fancy.press());
        System.out.println(new MuteRemote(new Radio()).press());
    }
}
