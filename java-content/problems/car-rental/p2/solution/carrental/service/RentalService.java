package carrental.service;

import carrental.charge.AddOnCharge;
import carrental.charge.Charge;
import carrental.charge.LateReturnFee;
import carrental.charge.RentalCharge;
import carrental.exception.NoCarAvailableException;
import carrental.exception.ReservationNotFoundException;
import carrental.model.AddOn;
import carrental.model.Car;
import carrental.model.CarClass;
import carrental.model.Receipt;
import carrental.model.RentalPeriod;
import carrental.model.Reservation;
import carrental.model.ReservationStatus;
import carrental.strategy.PricingStrategy;
import java.time.Clock;
import java.time.LocalDate;
import java.util.Comparator;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.Set;

/** Rents out a fleet of cars, with add-ons, and charges late returns. */
public final class RentalService {
    private final List<Car> fleet;
    private final PricingStrategy pricing;
    private final Clock clock;
    private final Map<String, Reservation> reservations = new HashMap<>();
    private long nextReservationNumber = 1;

    public RentalService(List<Car> fleet, PricingStrategy pricing, Clock clock) {
        this.fleet = sortedByPlate(fleet);
        this.pricing = Objects.requireNonNull(pricing, "pricing");
        this.clock = Objects.requireNonNull(clock, "clock");
    }

    /** Reserves the free car of the class with the lowest plate for the whole period, with no add-ons. */
    public Reservation reserve(String customer, CarClass carClass, RentalPeriod period) {
        return reserve(customer, carClass, period, Set.of());
    }

    /** Reserves the free car of the class with the lowest plate, with the add-ons the customer chose. */
    public Reservation reserve(String customer, CarClass carClass, RentalPeriod period, Set<AddOn> addOns) {
        requireCustomer(customer);
        requireNotPast(period);
        Objects.requireNonNull(addOns, "addOns");
        Car car = availableCars(carClass, period).stream()
                .findFirst()
                .orElseThrow(() -> new NoCarAvailableException(carClass, period));
        Reservation reservation =
                new Reservation("R" + nextReservationNumber++, customer, carClass, car.plate(), period, addOns);
        return save(reservation);
    }

    /** The cars of the class with no open reservation on any day of the period, by plate. */
    public List<Car> availableCars(CarClass carClass, RentalPeriod period) {
        Objects.requireNonNull(carClass, "carClass");
        Objects.requireNonNull(period, "period");
        return fleet.stream()
                .filter(car -> car.carClass() == carClass)
                .filter(car -> isFree(car.plate(), period))
                .toList();
    }

    /** Hands the reserved car over, from the first day of the period until the day before it is due back. */
    public Reservation pickUp(String reservationId) {
        Reservation reservation = find(reservationId);
        requireStatus(reservation, ReservationStatus.RESERVED);
        LocalDate today = LocalDate.now(clock);
        RentalPeriod period = reservation.period();
        if (today.isBefore(period.start()) || !today.isBefore(period.end())) {
            throw new IllegalStateException(
                    "Reservation " + reservationId + " runs from " + period + ", so it cannot be picked up on " + today);
        }
        if (isOut(reservation.plate())) {
            throw new IllegalStateException("Car " + reservation.plate() + " is still out with an earlier rental");
        }
        return save(reservation.withStatus(ReservationStatus.PICKED_UP));
    }

    /** Takes the car back and charges the days reserved, the add-ons and any late days. */
    public Receipt returnCar(String reservationId) {
        Reservation reservation = find(reservationId);
        requireStatus(reservation, ReservationStatus.PICKED_UP);
        save(reservation.withStatus(ReservationStatus.RETURNED));
        Charge charge = charge(reservation, LocalDate.now(clock));
        return new Receipt(reservationId, reservation.plate(), charge.lines());
    }

    public Optional<Reservation> findReservation(String reservationId) {
        return Optional.ofNullable(reservations.get(Objects.requireNonNull(reservationId, "reservationId")));
    }

    /** The rental, wrapped in one decorator per add-on, then in a late fee if the car came back late. */
    private Charge charge(Reservation reservation, LocalDate returnedOn) {
        RentalPeriod period = reservation.period();
        Charge charge = new RentalCharge(
                reservation.carClass() + " rental", pricing.priceCents(reservation.carClass(), period));
        for (AddOn addOn : reservation.addOns()) {
            charge = new AddOnCharge(charge, addOn, period.days());
        }
        if (returnedOn.isAfter(period.end())) {
            RentalPeriod lateDays = new RentalPeriod(period.end(), returnedOn);
            charge = new LateReturnFee(charge, pricing.priceCents(reservation.carClass(), lateDays));
        }
        return charge;
    }

    /** True when no open reservation of the car shares a day with the period. */
    private boolean isFree(String plate, RentalPeriod period) {
        return reservations.values().stream()
                .filter(r -> r.plate().equals(plate) && r.isOpen())
                .noneMatch(r -> r.period().overlaps(period));
    }

    /** True while the car is on the road with a reservation that has not been returned. */
    private boolean isOut(String plate) {
        return reservations.values().stream()
                .anyMatch(r -> r.plate().equals(plate) && r.status() == ReservationStatus.PICKED_UP);
    }

    private Reservation find(String reservationId) {
        return findReservation(reservationId).orElseThrow(() -> new ReservationNotFoundException(reservationId));
    }

    private Reservation save(Reservation reservation) {
        reservations.put(reservation.id(), reservation);
        return reservation;
    }

    private static void requireStatus(Reservation reservation, ReservationStatus expected) {
        if (reservation.status() != expected) {
            throw new IllegalStateException("Reservation " + reservation.id() + " is " + reservation.status()
                    + ", not " + expected);
        }
    }

    private void requireNotPast(RentalPeriod period) {
        Objects.requireNonNull(period, "period");
        LocalDate today = LocalDate.now(clock);
        if (period.start().isBefore(today)) {
            throw new IllegalArgumentException("A rental cannot start in the past: " + period.start() + " is before " + today);
        }
    }

    private static void requireCustomer(String customer) {
        Objects.requireNonNull(customer, "customer");
        if (customer.isBlank()) {
            throw new IllegalArgumentException("A reservation needs the customer's name");
        }
    }

    private static List<Car> sortedByPlate(List<Car> fleet) {
        Set<String> plates = new HashSet<>();
        for (Car car : Objects.requireNonNull(fleet, "fleet")) {
            if (!plates.add(car.plate())) {
                throw new IllegalArgumentException("Plate " + car.plate() + " is listed twice");
            }
        }
        return fleet.stream().sorted(Comparator.comparing(Car::plate)).toList();
    }
}
