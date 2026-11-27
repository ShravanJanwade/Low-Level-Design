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
import carrental.model.Fleet;
import carrental.model.Receipt;
import carrental.model.RentalPeriod;
import carrental.model.Reservation;
import carrental.model.ReservationStatus;
import carrental.model.Transfer;
import carrental.strategy.PricingStrategy;
import java.time.Clock;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.Set;

/**
 * Rents cars at several branches for many clerks at once: one lock keeps the fleet's branches and
 * the reservations consistent, so a car is never promised twice or moved while it is promised.
 */
public final class RentalService {
    private final Object lock = new Object();
    private final Fleet fleet; // its branches change under lock
    private final PricingStrategy pricing;
    private final Clock clock;
    private final Map<String, Reservation> reservations = new HashMap<>(); // guarded by lock
    private long nextReservationNumber = 1; // guarded by lock

    public RentalService(Map<String, List<Car>> fleetByBranch, PricingStrategy pricing, Clock clock) {
        this.fleet = new Fleet(fleetByBranch);
        this.pricing = Objects.requireNonNull(pricing, "pricing");
        this.clock = Objects.requireNonNull(clock, "clock");
    }

    /** Reserves the free car of the class with the lowest plate at the branch, with no add-ons. */
    public Reservation reserve(String customer, String branch, CarClass carClass, RentalPeriod period) {
        return reserve(customer, branch, carClass, period, Set.of());
    }

    /** Reserves a free car at the branch. Choosing the car and recording the reservation are one step. */
    public Reservation reserve(String customer, String branch, CarClass carClass, RentalPeriod period, Set<AddOn> addOns) {
        requireCustomer(customer);
        requireNotPast(period);
        Objects.requireNonNull(addOns, "addOns");
        synchronized (lock) {
            Car car = availableCars(branch, carClass, period).stream()
                    .findFirst()
                    .orElseThrow(() -> new NoCarAvailableException(
                            branch, carClass, period, branchesWithAFreeCar(branch, carClass, period)));
            return save(new Reservation("R" + nextReservationNumber++, customer, carClass, car.plate(), period, addOns));
        }
    }

    /** The free cars of the class at the branch for the whole period, by plate. */
    public List<Car> availableCars(String branch, CarClass carClass, RentalPeriod period) {
        Objects.requireNonNull(carClass, "carClass");
        Objects.requireNonNull(period, "period");
        synchronized (lock) {
            return fleet.carsAt(branch, carClass).stream()
                    .filter(car -> isFree(car.plate(), period))
                    .toList();
        }
    }

    /** Moves a car with no open reservation to another branch, under the same lock as reserve. */
    public Transfer transfer(String plate, String toBranch) {
        String from;
        synchronized (lock) {
            Optional<Reservation> open = reservations.values().stream()
                    .filter(r -> r.plate().equals(plate) && r.isOpen())
                    .findFirst();
            if (open.isPresent()) {
                throw new IllegalStateException("Car " + plate + " has an open reservation, " + open.get().id());
            }
            from = fleet.move(plate, toBranch);
        }
        return new Transfer(plate, from, toBranch, LocalDate.now(clock));
    }

    /** The branch the car stands at now. */
    public String branchOf(String plate) {
        synchronized (lock) {
            return fleet.branchOf(plate);
        }
    }

    /** Hands the reserved car over, from the first day of the period until the day before it is due back. */
    public Reservation pickUp(String reservationId) {
        LocalDate today = LocalDate.now(clock);
        synchronized (lock) {
            Reservation reservation = find(reservationId);
            requireStatus(reservation, ReservationStatus.RESERVED);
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
    }

    /** Takes the car back under the lock, then prices the receipt outside it. */
    public Receipt returnCar(String reservationId) {
        Reservation reservation;
        synchronized (lock) {
            reservation = find(reservationId);
            requireStatus(reservation, ReservationStatus.PICKED_UP);
            save(reservation.withStatus(ReservationStatus.RETURNED));
        }
        Charge charge = charge(reservation, LocalDate.now(clock));
        return new Receipt(reservationId, reservation.plate(), charge.lines());
    }

    public Optional<Reservation> findReservation(String reservationId) {
        Objects.requireNonNull(reservationId, "reservationId");
        synchronized (lock) {
            return Optional.ofNullable(reservations.get(reservationId));
        }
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

    /** The other branches with a car of the class free for the whole period, by name. Caller holds lock. */
    private List<String> branchesWithAFreeCar(String except, CarClass carClass, RentalPeriod period) {
        return fleet.branches().stream()
                .filter(branch -> !branch.equals(except))
                .filter(branch -> !availableCars(branch, carClass, period).isEmpty())
                .toList();
    }

    /** True when no open reservation of the car shares a day with the period. Caller holds lock. */
    private boolean isFree(String plate, RentalPeriod period) {
        return reservations.values().stream()
                .filter(r -> r.plate().equals(plate) && r.isOpen())
                .noneMatch(r -> r.period().overlaps(period));
    }

    /** True while the car is on the road with a reservation that has not been returned. Caller holds lock. */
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
}
