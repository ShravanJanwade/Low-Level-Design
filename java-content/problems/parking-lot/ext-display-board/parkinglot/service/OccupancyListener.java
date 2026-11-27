package parkinglot.service;

import parkinglot.model.FreeSpots;

/** Hears how many spots are free after every park and every exit. */
public interface OccupancyListener {
    /** Called after the lot releases its lock, so updates from two gates can arrive in either order. */
    void freeSpotsChanged(FreeSpots update);
}
