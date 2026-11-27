package dailygrind.serving;

/** The parts for drinks a courier carries: a sealed cup under a tamper-proof seal. */
public final class DeliveryKit implements ServingKit {
    @Override
    public Cup cup() {
        return new SealedCup();
    }

    @Override
    public Cover cover() {
        return new TamperSeal();
    }
}
