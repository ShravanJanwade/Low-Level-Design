package trafficsignal.model;

/** The phases of the cycle, named for the road that may move. WALK stops every vehicle so people can cross. */
public enum Phase {
    NS_ARROW,
    NS_GREEN,
    NS_YELLOW,
    EW_GREEN,
    EW_YELLOW,
    WALK
}
