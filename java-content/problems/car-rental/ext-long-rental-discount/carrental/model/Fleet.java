package carrental.model;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.TreeSet;

/** Every car the company owns and the branch it stands at now. Only a transfer moves a car. */
public final class Fleet {
    private final List<Car> cars;
    private final List<String> branches;
    private final Map<String, String> branchByPlate = new HashMap<>();

    public Fleet(Map<String, List<Car>> carsByBranch) {
        Objects.requireNonNull(carsByBranch, "carsByBranch");
        if (carsByBranch.isEmpty()) {
            throw new IllegalArgumentException("A fleet needs at least one branch");
        }
        List<Car> all = new ArrayList<>();
        carsByBranch.forEach((branch, carsThere) -> {
            requireName(branch);
            for (Car car : carsThere) {
                if (branchByPlate.putIfAbsent(car.plate(), branch) != null) {
                    throw new IllegalArgumentException("Plate " + car.plate() + " is listed twice");
                }
                all.add(car);
            }
        });
        this.cars = all.stream().sorted(Comparator.comparing(Car::plate)).toList();
        this.branches = List.copyOf(new TreeSet<>(carsByBranch.keySet()));
    }

    /** Every branch, by name. */
    public List<String> branches() {
        return branches;
    }

    /** The cars of the class standing at the branch now, by plate. */
    public List<Car> carsAt(String branch, CarClass carClass) {
        requireBranch(branch);
        return cars.stream()
                .filter(car -> car.carClass() == carClass && branchByPlate.get(car.plate()).equals(branch))
                .toList();
    }

    public String branchOf(String plate) {
        String branch = branchByPlate.get(Objects.requireNonNull(plate, "plate"));
        if (branch == null) {
            throw new IllegalArgumentException("No car has the plate " + plate);
        }
        return branch;
    }

    /** Moves the car to another branch and returns the branch it left. */
    public String move(String plate, String toBranch) {
        requireBranch(toBranch);
        String from = branchOf(plate);
        if (from.equals(toBranch)) {
            throw new IllegalArgumentException("Car " + plate + " is already at " + toBranch);
        }
        branchByPlate.put(plate, toBranch);
        return from;
    }

    private void requireBranch(String branch) {
        if (!branches.contains(Objects.requireNonNull(branch, "branch"))) {
            throw new IllegalArgumentException("No branch is named " + branch);
        }
    }

    private static void requireName(String branch) {
        if (Objects.requireNonNull(branch, "branch").isBlank()) {
            throw new IllegalArgumentException("A branch needs a name");
        }
    }
}
