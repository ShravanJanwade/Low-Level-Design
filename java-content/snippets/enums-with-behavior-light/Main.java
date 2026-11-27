public class Main {
    enum Light {
        GREEN(30) {
            @Override
            Light next() {
                return YELLOW;
            }
        },
        YELLOW(5) {
            @Override
            Light next() {
                return RED;
            }
        },
        RED(40) {
            @Override
            Light next() {
                return GREEN;
            }
        };

        final int seconds;

        Light(int seconds) {
            this.seconds = seconds;
        }

        abstract Light next();
    }

    public static void main(String[] args) {
        Light light = Light.RED;
        int waited = 0;
        for (int i = 0; i < 2; i++) {
            light = light.next();
            waited += light.seconds;
        }
        System.out.println(light + " " + waited);
        System.out.println(Light.valueOf("GREEN").next().ordinal());
    }
}
