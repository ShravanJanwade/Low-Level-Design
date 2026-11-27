package elevator.strategy;

import elevator.model.CarStatus;
import elevator.model.HallCall;
import java.util.Comparator;
import java.util.List;

/** Sends the car closest to the call; on a tie, the car listed first. */
public final class NearestCarDispatch implements DispatchStrategy {

    @Override
    public CarStatus choose(HallCall call, List<CarStatus> cars) {
        return cars.stream()
                .min(Comparator.comparingInt(car -> Math.abs(car.floor() - call.floor())))
                .orElseThrow();
    }
}
