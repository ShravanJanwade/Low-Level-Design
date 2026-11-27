package elevator.strategy;

import elevator.model.CarStatus;
import elevator.model.HallCall;
import java.util.Comparator;
import java.util.List;

/** For the morning rush: sends the car with the fewest stops, then the nearest, then the one listed first. */
public final class FewestStopsDispatch implements DispatchStrategy {

    @Override
    public CarStatus choose(HallCall call, List<CarStatus> cars) {
        return cars.stream()
                .min(Comparator.comparingInt(CarStatus::pendingStops)
                        .thenComparingInt(car -> Math.abs(car.floor() - call.floor())))
                .orElseThrow();
    }
}
