import { FormEvent, useState } from 'react';
import { useAvailableRooms } from 'pages/RoomBookingPage/hooks/use-available-rooms';
import { useCreateReservation } from 'pages/RoomBookingPage/hooks/use-create-reservation';
import { CreateReservationForm, useReservationFilters } from 'pages/RoomBookingPage/hooks/use-reservation-filters';

export type { CreateReservationForm };

export const useReservationForm = () => {
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);

  const { form, onChangeProperties, preferredFloor, setPreferredFloor, validMessage, isFilterComplete } =
    useReservationFilters();
  const { floors, availableRooms } = useAvailableRooms({ form, preferredFloor, isFilterComplete });
  const { errorMessage, clearBookingState, handleBook, isLoading } = useCreateReservation({
    form,
    selectedRoomId,
    resetSelectedRoom: () => setSelectedRoomId(null),
  });

  const handleFilterChange = () => {
    clearBookingState();
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
  };

  return {
    form,
    onChangeProperties,
    handleFilterChange,
    preferredFloor,
    setPreferredFloor,
    errorMessage,
    onSubmit,
    selectedRoomId,
    setSelectedRoomId,
    validMessage,
    isFilterComplete,
    floors,
    availableRooms,
    handleBook,
    isLoading,
  };
};