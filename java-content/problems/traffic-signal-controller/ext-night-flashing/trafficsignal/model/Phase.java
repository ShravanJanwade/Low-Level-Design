package trafficsignal.model;

/** The phases of the cycle, named for the road that may move. FLASHING is the night mode. */
public enum Phase {
    NS_GREEN,
    NS_YELLOW,
    EW_GREEN,
    EW_YELLOW,
    WALK,
    FLASHING
}
