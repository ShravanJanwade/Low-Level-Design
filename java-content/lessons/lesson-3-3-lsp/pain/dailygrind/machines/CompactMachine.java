package dailygrind.machines;

/** The pop-up stand's compact machine. A large cup does not fit under its spout. */
public class CompactMachine extends CoffeeMachine {
    @Override
    public String brew(Size size) {
        if (size == Size.LARGE) {
            throw new IllegalArgumentException("A large cup does not fit");
        }
        return super.brew(size);
    }
}
