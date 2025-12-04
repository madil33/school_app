import React, { useState, useEffect, useRef } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { Toast } from 'primereact/toast';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import { FilterMatchMode } from 'primereact/api';
import { staffApi } from '../services/api';
import { Staff } from '../types';
import { useAuth } from '../context/AuthContext';

const StaffList: React.FC = () => {
  const [staffList, setStaffList] = useState<Staff[]>([]);
  const [staff, setStaff] = useState<Staff>({ name: '', email: '', role: '' });
  const [dialogVisible, setDialogVisible] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [loading, setLoading] = useState(true);
  const [globalFilter, setGlobalFilter] = useState('');
  const [filters] = useState({
    global: { value: null, matchMode: FilterMatchMode.CONTAINS },
  });
  const toast = useRef<Toast>(null);
  const { isAdmin } = useAuth();

  useEffect(() => {
    loadStaff();
  }, []);

  const loadStaff = async () => {
    try {
      setLoading(true);
      const response = await staffApi.getAll();
      setStaffList(response.data);
    } catch (error) {
      toast.current?.show({
        severity: 'error',
        summary: 'Fehler',
        detail: 'Personal konnte nicht geladen werden',
        life: 3000,
      });
    } finally {
      setLoading(false);
    }
  };

  const openNew = () => {
    setStaff({ name: '', email: '', role: '' });
    setIsEdit(false);
    setDialogVisible(true);
  };

  const editStaff = (rowData: Staff) => {
    setStaff({ ...rowData });
    setIsEdit(true);
    setDialogVisible(true);
  };

  const hideDialog = () => {
    setDialogVisible(false);
    setStaff({ name: '', email: '', role: '' });
    setIsEdit(false);
  };

  // Funktion für das Inline-Formular (nur Hinzufügen)
  const addNewStaff = async () => {
    if (!staff.name.trim()) {
      toast.current?.show({
        severity: 'warn',
        summary: 'Warnung',
        detail: 'Name ist erforderlich',
        life: 3000,
      });
      return;
    }

    try {
      const newStaff = { name: staff.name, email: staff.email, role: staff.role };
      await staffApi.create(newStaff);
      toast.current?.show({
        severity: 'success',
        summary: 'Erfolg',
        detail: 'Personal hinzugefügt',
        life: 3000,
      });
      setStaff({ name: '', email: '', role: '' });
      loadStaff();
    } catch (error) {
      console.error('Error adding staff:', error);
      toast.current?.show({
        severity: 'error',
        summary: 'Fehler',
        detail: 'Fehler beim Hinzufügen. Ist das Backend erreichbar?',
        life: 5000,
      });
    }
  };

  const saveStaff = async () => {
    if (!staff.name.trim()) {
      toast.current?.show({
        severity: 'warn',
        summary: 'Warnung',
        detail: 'Name ist erforderlich',
        life: 3000,
      });
      return;
    }

    try {
      if (isEdit && staff.id) {
        await staffApi.update(staff.id, staff);
        toast.current?.show({
          severity: 'success',
          summary: 'Erfolg',
          detail: 'Personal aktualisiert',
          life: 3000,
        });
      } else {
        await staffApi.create(staff);
        toast.current?.show({
          severity: 'success',
          summary: 'Erfolg',
          detail: 'Personal hinzugefügt',
          life: 3000,
        });
      }
      hideDialog();
      loadStaff();
    } catch (error) {
      toast.current?.show({
        severity: 'error',
        summary: 'Fehler',
        detail: 'Fehler beim Speichern',
        life: 3000,
      });
    }
  };

  const confirmDeleteStaff = (rowData: Staff) => {
    confirmDialog({
      message: `Möchten Sie "${rowData.name}" wirklich löschen?`,
      header: 'Löschen bestätigen',
      icon: 'pi pi-exclamation-triangle',
      acceptClassName: 'p-button-danger',
      acceptLabel: 'Ja, löschen',
      rejectLabel: 'Abbrechen',
      accept: () => deleteStaff(rowData),
    });
  };

  const deleteStaff = async (rowData: Staff) => {
    try {
      if (rowData.id) {
        await staffApi.delete(rowData.id);
        toast.current?.show({
          severity: 'success',
          summary: 'Erfolg',
          detail: 'Personal gelöscht',
          life: 3000,
        });
        loadStaff();
      }
    } catch (error) {
      toast.current?.show({
        severity: 'error',
        summary: 'Fehler',
        detail: 'Fehler beim Löschen',
        life: 3000,
      });
    }
  };

  const actionBodyTemplate = (rowData: Staff) => {
    if (!isAdmin()) return null;
    
    return (
      <div className="flex gap-2">
        <Button
          icon="pi pi-pencil"
          className="p-button-rounded p-button-warning"
          onClick={() => editStaff(rowData)}
          tooltip="Bearbeiten"
        />
        <Button
          icon="pi pi-trash"
          className="p-button-rounded p-button-danger"
          onClick={() => confirmDeleteStaff(rowData)}
          tooltip="Löschen"
        />
      </div>
    );
  };

  const header = (
    <div className="flex justify-content-between align-items-center">
      <h2 className="m-0">👔 Personal</h2>
      {isAdmin() && (
        <span className="p-input-icon-left">
          <i className="pi pi-search" />
          <InputText
            value={globalFilter}
            onChange={(e) => setGlobalFilter(e.target.value)}
            placeholder="Suchen..."
          />
        </span>
      )}
    </div>
  );

  const dialogFooter = (
    <div>
      <Button label="Abbrechen" icon="pi pi-times" className="p-button-text" onClick={hideDialog} />
      <Button label="Speichern" icon="pi pi-check" onClick={saveStaff} />
    </div>
  );

  return (
    <div>
      <Toast ref={toast} />
      <ConfirmDialog />

      <div className="form-section">
        <h3>Neues Personal hinzufügen</h3>
        <div className="grid">
          <div className="col-12 md:col-4">
            <div className="field">
              <label htmlFor="newName">Name *</label>
              <InputText
                id="newName"
                value={staff.name}
                onChange={(e) => setStaff({ ...staff, name: e.target.value })}
                className="w-full"
                placeholder="Name eingeben"
              />
            </div>
          </div>
          <div className="col-12 md:col-4">
            <div className="field">
              <label htmlFor="newEmail">Email</label>
              <InputText
                id="newEmail"
                value={staff.email}
                onChange={(e) => setStaff({ ...staff, email: e.target.value })}
                className="w-full"
                placeholder="email@example.com"
              />
            </div>
          </div>
          <div className="col-12 md:col-4">
            <div className="field">
              <label htmlFor="newRole">Position</label>
              <InputText
                id="newRole"
                value={staff.role}
                onChange={(e) => setStaff({ ...staff, role: e.target.value })}
                className="w-full"
                placeholder="z.B. Schulleiter"
              />
            </div>
          </div>
        </div>
        <Button
          label="Personal hinzufügen"
          icon="pi pi-plus"
          className="p-button-success"
          onClick={addNewStaff}
        />
      </div>

      {isAdmin() && (
        <DataTable
          value={staffList}
          header={header}
          loading={loading}
          paginator
          rows={10}
          rowsPerPageOptions={[5, 10, 25, 50]}
          globalFilter={globalFilter}
          filters={filters}
          emptyMessage="Kein Personal gefunden"
          className="p-datatable-sm"
          stripedRows
          showGridlines
        >
          <Column field="id" header="ID" sortable style={{ width: '80px' }} />
          <Column field="name" header="Name" sortable filter />
          <Column field="email" header="Email" sortable filter />
          <Column field="role" header="Position" sortable filter />
          <Column body={actionBodyTemplate} header="Aktionen" style={{ width: '150px' }} />
        </DataTable>
      )}

      {!isAdmin() && (
        <div className="p-4 bg-blue-50 border-round">
          <p className="text-blue-700">
            <i className="pi pi-info-circle mr-2"></i>
            Als Benutzer können Sie neues Personal hinzufügen. Die Liste ist nur für Administratoren sichtbar.
          </p>
        </div>
      )}

      <Dialog
        visible={dialogVisible}
        style={{ width: '450px' }}
        header={isEdit ? 'Personal bearbeiten' : 'Neues Personal'}
        modal
        footer={dialogFooter}
        onHide={hideDialog}
      >
        <div className="field">
          <label htmlFor="name">Name *</label>
          <InputText
            id="name"
            value={staff.name}
            onChange={(e) => setStaff({ ...staff, name: e.target.value })}
            className="w-full"
            required
            autoFocus
          />
        </div>
        <div className="field">
          <label htmlFor="email">Email</label>
          <InputText
            id="email"
            value={staff.email}
            onChange={(e) => setStaff({ ...staff, email: e.target.value })}
            className="w-full"
          />
        </div>
        <div className="field">
          <label htmlFor="role">Position</label>
          <InputText
            id="role"
            value={staff.role}
            onChange={(e) => setStaff({ ...staff, role: e.target.value })}
            className="w-full"
          />
        </div>
      </Dialog>
    </div>
  );
};

export default StaffList;
