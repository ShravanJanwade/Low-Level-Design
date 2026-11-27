package dailygrind.smells;

/** Steams milk for the barista: a temperature and a foam for each kind of milk. */
public class MilkSteamer {
    public int temperatureFor(String milk) {
        switch (milk) {
            case "whole":
                return 65;
            case "oat":
                return 60;
            case "almond":
                return 55;
            default:
                throw new IllegalArgumentException("Unknown milk " + milk);
        }
    }

    public String foamFor(String milk) {
        switch (milk) {
            case "whole":
                return "thick";
            case "oat":
                return "silky";
            default:
                return "light";
        }
    }
}
