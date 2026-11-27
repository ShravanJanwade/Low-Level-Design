package carrental.service;

import carrental.model.Car;
import carrental.model.CarClass;
import carrental.model.Receipt;
import carrental.model.RentalPeriod;
import carrental.model.Reservation;
import carrental.strategy.PricingStrategy;
import java.time.Clock;
import java.util.List;
import java.util.Optional;

/** Rents out a fleet of cars: reserves a free car of a class, hands it over and takes it back. */
public final class RentalService {

    public RentalService(List<Car> fleet, PricingStrategy pricing, Clock clock) {
        throw new UnsupportedOperationException("Part 1: remember the fleet, the pricing strategy and the clock");
    }

    /** Reserves the free car of the class with the lowest plate for the whole period. */
    public Reservation reserve(String customer, CarClass carClass, RentalPeriod period) {
        throw new UnsupportedOperationException("Part 1: find a car of the class that is free for the period, then record it");
    }

    /** The cars of the class with no open reservation on any day of the period, by plate. */
    public List<Car> availableCars(CarClass carClass, RentalPeriod period) {
        throw new UnsupportedOperationException("Part 1: list the cars of the class that are free for the period");
    }

    /** Hands the reserved car to the customer. */
    public Reservation pickUp(String reservationId) {
        throw new UnsupportedOperationException("Part 1: check the reservation and the date, then mark it PICKED_UP");
    }

    /** Takes the car back and charges the days reserved. */
    public Receipt returnCar(String reservationId) {
        throw new UnsupportedOperationException("Part 1: mark the reservation RETURNED and price the period");
    }

    public Optional<Reservation> findReservation(String reservationId) {
        throw new UnsupportedOperationException("Part 1: look the reservation up by its id");
    }
}
