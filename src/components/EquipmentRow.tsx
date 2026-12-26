// อุปกรณ์หนึ่งแถว (หน้าตาจาก Lab 3 ให้ไว้ ปุ่มยังกดไม่ได้ผล)
//
// CP3
//   - useMutation 3 ตัว: borrow, giveBack, remove (return เป็นคำสงวน ตั้งชื่อตัวแปรไม่ได้)
//     mutationFn เรียกฟังก์ชันจาก ../api
//     onSuccess คืนผลของ queryClient.invalidateQueries({ queryKey: ["items"] })
//   - ใส่ onClick ให้ปุ่ม เช่น onClick={() => borrow.mutate(item.id)}
//     และ disabled ระหว่างที่ isPending
//   - ผิดพลาดให้แสดง <span role="alert">ข้อความจาก server</span> ในแถวนี้
import type { Equipment } from "../types";
import { USER_ID } from "../user";
import { borrowRequest, removeRequest, returnRequest } from "../api";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import "./EquipmentRow.css";

interface RowProps {
  item: Equipment;
}

export function EquipmentRow({ item }: RowProps) {
  const free = item.status === "available";
  const queryClient = useQueryClient();
  const refreshItems = () => queryClient.invalidateQueries({ queryKey: ["items"] });
  const borrow = useMutation({
    mutationFn: () => borrowRequest(item.id, USER_ID),
    onSuccess: refreshItems,
  });
  const giveBack = useMutation({
    mutationFn: () => returnRequest(item.id),
    onSuccess: refreshItems,
  });
  const remove = useMutation({
    mutationFn: () => removeRequest(item.id),
    onSuccess: refreshItems,
  });
  const isPending = borrow.isPending || giveBack.isPending || remove.isPending;

  return (
    <li className={free ? "row free" : "row busy"}>
      {item.name} · {free ? "ว่าง" : `${item.borrowedBy ?? "-"}ยืม`}
      {free ? (
        <button type="button" onClick={() => borrow.mutate()} disabled={isPending}>ยืม</button>
      ) : (
        <button type="button" onClick={() => giveBack.mutate()} disabled={isPending}>คืน</button>
      )}
      <button type="button" onClick={() => remove.mutate()} disabled={isPending}>ลบ</button>
      {borrow.isError && <span role="alert">{borrow.error.message}</span>}
      {giveBack.isError && <span role="alert">{giveBack.error.message}</span>}
      {remove.isError && <span role="alert">{remove.error.message}</span>}
    </li>
  );
}
