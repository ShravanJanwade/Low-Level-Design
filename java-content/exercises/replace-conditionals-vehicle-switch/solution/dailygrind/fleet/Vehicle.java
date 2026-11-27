package dailygrind.fleet;

/** A delivery vehicle. Each kind of vehicle is a subclass that answers for itself. */
public abstract class Vehicle {
    /** How many cups the vehicle can carry on one run. */
    public abstract int capacityCups();

    /** Minutes to cover the distance and hand the order over. */
    public abstract int minutesFor(int km);

    /** What the run costs the café in fuel and wear, in cents. */
    public abstract long costCents(int km);
}
