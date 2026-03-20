import React from 'react';
import { useReservationForm } from 'pages/RoomBookingPage/hooks/use-reservation-form';
import { Border, Spacing } from '_tosslib/components';
import ErrorMessage from 'pages/RoomBookingPage/features/reservation-form/ErrorMessage';
import ReservationConditionInput from 'pages/RoomBookingPage/features/reservation-form/ReservationConditionInput';
import ValidError from 'pages/RoomBookingPage/features/reservation-form/ValidError';

const ReservationForm = () => {
  const {
    form,
    onChangeProperties,
    handleFilterChange,
    preferredFloor,
    setPreferredFloor,
    errorMessage,
    onSubmit,
    validMessage,
  } = useReservationForm();

  return (
    <form onSubmit={onSubmit}>
      {errorMessage && <ErrorMessage message={errorMessage} />}
      <Spacing size={24} />
      <ReservationConditionInput
        {...form}
        preferredFloor={preferredFloor}
        setPreferredFloor={setPreferredFloor}
        onChangeProperties={onChangeProperties}
        handleFilterChange={handleFilterChange}
      />
      <ValidError message={validMessage} />

      <Spacing size={24} />
      <Border size={8} />
      <Spacing size={24} />

    </form>
  );
};

export default ReservationForm;
