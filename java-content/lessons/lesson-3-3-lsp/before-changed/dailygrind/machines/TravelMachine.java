package dailygrind.machines;

/** The bike cart's travel machine. Only a small cup fits. */
public class TravelMachine extends CoffeeMachine {
    @Override
    public String brew(Size size) {
        if (size != Size.SMALL) {
            throw new IllegalArgumentException("Only a small cup fits");
        }
        return super.brew(size);
    }
}
