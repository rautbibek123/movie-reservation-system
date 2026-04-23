import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { seatService } from '../services';
import { useDispatch, useSelector } from 'react-redux';
import { setSelectedSeats } from '../store/bookingSlice';
import BackButton from '../components/common/BackButton';
import { Armchair } from 'lucide-react';

const SeatSelection = () => {
    const { showtimeId } = useParams();
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const selectedSeats = useSelector((state) => state.booking.selectedSeats);

    const { data: seatMap, isLoading, error } = useQuery({
        queryKey: ['seatMap', showtimeId],
        queryFn: () => seatService.getSeatMap(showtimeId)
    });

    const [localSelection, setLocalSelection] = useState([]);

    // Mutation to lock seats
    const lockSeatsMutation = useMutation({
        mutationFn: (seatIds) => seatService.lockSeats(seatIds, showtimeId),
        onSuccess: (data) => {
            const selectedSeatObjects = seatMap.filter(s => localSelection.includes(s._id));
            dispatch(setSelectedSeats(selectedSeatObjects));
            navigate('/food');
        },
        onError: (error) => {
            alert(error.response?.data?.message || 'Failed to lock seats. Please try again.');
        }
    });

    if (isLoading) return <div className="text-center py-12">Loading seats...</div>;
    if (error) return <div className="text-center py-12 text-red-500">Failed to load seats.</div>;

    const toggleSeat = (seat) => {
        if (seat.status !== 'available') return; // Can't select booked/locked seats

        if (localSelection.includes(seat._id)) {
            setLocalSelection(localSelection.filter((id) => id !== seat._id));
        } else {
            setLocalSelection([...localSelection, seat._id]);
        }
    };

    const handleProceed = () => {
        if (localSelection.length === 0) return;
        lockSeatsMutation.mutate(localSelection);
    };

    // Get seat color based on status
    const getSeatColor = (seat) => {
        if (localSelection.includes(seat._id)) {
            return 'bg-green-500 hover:bg-green-600 text-white'; // Selected
        }
        if (seat.status === 'booked') {
            return 'bg-red-500 cursor-not-allowed text-white'; // Booked
        }
        if (seat.status === 'locked') {
            return 'bg-yellow-500 cursor-not-allowed text-white'; // Locked by another user
        }
        return 'bg-gray-700 hover:bg-gray-600 text-gray-300'; // Available
    };

    // Group seats by row
    const seatsByRow = {};
    seatMap?.forEach(seat => {
        if (!seatsByRow[seat.row]) {
            seatsByRow[seat.row] = [];
        }
        seatsByRow[seat.row].push(seat);
    });

    // Sort rows alphabetically
    const sortedRows = Object.keys(seatsByRow).sort();

    return (
        <div className="container mx-auto px-4 py-12">
            <BackButton />
            <h1 className="text-4xl font-bold gradient-text mb-8">Select Seats</h1>

            {/* Legend - Mobile Optimized */}
            <div className="flex flex-wrap gap-4 md:gap-6 mb-6 md:mb-8 justify-center px-2">
                <div className="flex items-center gap-2">
                    <Armchair className="w-6 h-6 md:w-5 md:h-5 text-gray-300" />
                    <span className="text-sm md:text-base text-gray-400">Available</span>
                </div>
                <div className="flex items-center gap-2">
                    <Armchair className="w-6 h-6 md:w-5 md:h-5 text-green-500" />
                    <span className="text-sm md:text-base text-gray-400">Selected</span>
                </div>
                <div className="flex items-center gap-2">
                    <Armchair className="w-6 h-6 md:w-5 md:h-5 text-red-500" />
                    <span className="text-sm md:text-base text-gray-400">Booked</span>
                </div>
                <div className="flex items-center gap-2">
                    <Armchair className="w-6 h-6 md:w-5 md:h-5 text-yellow-500" />
                    <span className="text-sm md:text-base text-gray-400">Locked</span>
                </div>
            </div>

            {/* Screen */}
            <div className="mb-6 md:mb-8">
                <div className="w-full max-w-2xl mx-auto px-4">
                    <div className="bg-gradient-to-b from-gray-700 to-gray-800 h-2 rounded-t-full mb-2"></div>
                    <p className="text-center text-gray-500 text-sm md:text-base">SCREEN</p>
                </div>
            </div>

            {/* Seat Map - Mobile Optimized with Horizontal Scroll */}
            <div className="w-full overflow-x-auto pb-4">
                <div className="inline-block min-w-full px-4">
                    <div className="mx-auto" style={{ width: 'fit-content' }}>
                        {sortedRows.map((row) => (
                            <div key={row} className="flex items-center justify-center gap-1 md:gap-2 mb-2 md:mb-3">
                                {/* Row Label */}
                                <div className="w-8 md:w-10 text-center text-gray-400 font-semibold text-sm md:text-base flex-shrink-0">
                                    {row}
                                </div>

                                {/* Seats */}
                                <div className="flex gap-1 md:gap-2">
                                    {seatsByRow[row]
                                        .sort((a, b) => a.number - b.number)
                                        .map((seat) => (
                                            <button
                                                key={seat._id}
                                                className={`relative p-2 md:p-2.5 rounded transition-all min-w-[40px] min-h-[40px] md:min-w-[36px] md:min-h-[36px] flex items-center justify-center ${getSeatColor(seat)}`}
                                                disabled={seat.status !== 'available'}
                                                onClick={() => toggleSeat(seat)}
                                                title={`${seat.row}${seat.number} - ${seat.category} - ₹${seat.price}`}
                                            >
                                                <Armchair className="w-5 h-5 md:w-4 md:h-4" />
                                                <span className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 text-[10px] md:text-xs font-semibold">
                                                    {seat.number}
                                                </span>
                                            </button>
                                        ))}
                                </div>

                                {/* Row Label (right side) */}
                                <div className="w-8 md:w-10 text-center text-gray-400 font-semibold text-sm md:text-base flex-shrink-0">
                                    {row}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
                {/* Scroll Hint for Mobile */}
                <p className="text-center text-gray-500 text-xs mt-2 md:hidden">
                    ← Swipe to see all seats →
                </p>
            </div>

            {/* Selected Seats Summary */}
            {localSelection.length > 0 && (
                <div className="mt-8 p-4 bg-gray-800 rounded-lg max-w-2xl mx-auto">
                    <h3 className="text-lg font-semibold mb-2">Selected Seats ({localSelection.length})</h3>
                    <div className="flex flex-wrap gap-2">
                        {seatMap
                            .filter(s => localSelection.includes(s._id))
                            .map(seat => (
                                <span key={seat._id} className="px-3 py-1 bg-green-600 rounded text-sm">
                                    {seat.row}{seat.number}
                                </span>
                            ))}
                    </div>
                    <p className="mt-3 text-gray-400">
                        Total: ₹{seatMap
                            .filter(s => localSelection.includes(s._id))
                            .reduce((sum, seat) => sum + seat.price, 0)}
                    </p>
                </div>
            )}

            <button
                className="btn-primary mt-6 mx-auto block"
                onClick={handleProceed}
                disabled={localSelection.length === 0 || lockSeatsMutation.isPending}
            >
                {lockSeatsMutation.isPending
                    ? 'Locking seats...'
                    : `Continue to Food Selection (${localSelection.length} seat${localSelection.length !== 1 ? 's' : ''})`
                }
            </button>
        </div>
    );
};

export default SeatSelection;
