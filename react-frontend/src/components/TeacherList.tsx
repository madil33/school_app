import React, { useState, useEffect, useRef } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { Toast } from 'primereact/toast';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import { FilterMatchMode } from 'primereact/api';
import { teacherApi } from '../services/api';
import { Teacher } from '../types';
import { useAuth } from '../context/AuthContext';

const TeacherList: React.FC = () => {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [teacher, setTeacher] = useState<Teacher>({ name: '', email: '', subject: '' });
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
    loadTeachers();
  }, []);

  const loadTeachers = async () => {
    try {
      setLoading(true);
      const response = await teacherApi.getAll();
      setTeachers(response.data);
    } catch (error) {
      toast.current?.show({
        severity: 'error',
        summary: 'Fehler',
        detail: 'Lehrer konnten nicht geladen werden',
        life: 3000,
      });
    } finally {
      setLoading(false);
    }
  };

  const openNew = () => {
    setTeacher({ name: '', email: '', subject: '' });
    setIsEdit(false);
    setDialogVisible(true);
  };

  const editTeacher = (rowData: Teacher) => {
    setTeacher({ ...rowData });
    setIsEdit(true);
    setDialogVisible(true);
  };

  const hideDialog = () => {
    setDialogVisible(false);
    setTeacher({ name: '', email: '', subject: '' });
    setIsEdit(false);
  };

  // Funktion für das Inline-Formular (nur Hinzufügen)
  const addNewTeacher = async () => {
    if (!teacher.name.trim()) {
      toast.current?.show({
        severity: 'warn',
        summary: 'Warnung',
        detail: 'Name ist erforderlich',
        life: 3000,
      });
      return;
    }

    try {
      const newTeacher = { name: teacher.name, email: teacher.email, subject: teacher.subject };
      await teacherApi.create(newTeacher);
      toast.current?.show({
        severity: 'success',
        summary: 'Erfolg',
        detail: 'Lehrer hinzugefügt',
        life: 3000,
      });
      setTeacher({ name: '', email: '', subject: '' });
      loadTeachers();
    } catch (error) {
      console.error('Error adding teacher:', error);
      toast.current?.show({
        severity: 'error',
        summary: 'Fehler',
        detail: 'Fehler beim Hinzufügen. Ist das Backend erreichbar?',
        life: 5000,
      });
    }
  };

  const saveTeacher = async () => {
    if (!teacher.name.trim()) {
      toast.current?.show({
        severity: 'warn',
        summary: 'Warnung',
        detail: 'Name ist erforderlich',
        life: 3000,
      });
      return;
    }

    try {
      if (isEdit && teacher.id) {
        await teacherApi.update(teacher.id, teacher);
        toast.current?.show({
          severity: 'success',
          summary: 'Erfolg',
          detail: 'Lehrer aktualisiert',
          life: 3000,
        });
      } else {
        await teacherApi.create(teacher);
        toast.current?.show({
          severity: 'success',
          summary: 'Erfolg',
          detail: 'Lehrer hinzugefügt',
          life: 3000,
        });
      }
      hideDialog();
      loadTeachers();
    } catch (error) {
      toast.current?.show({
        severity: 'error',
        summary: 'Fehler',
        detail: 'Fehler beim Speichern',
        life: 3000,
      });
    }
  };

  const confirmDeleteTeacher = (rowData: Teacher) => {
    confirmDialog({
      message: `Möchten Sie "${rowData.name}" wirklich löschen?`,
      header: 'Löschen bestätigen',
      icon: 'pi pi-exclamation-triangle',
      acceptClassName: 'p-button-danger',
      acceptLabel: 'Ja, löschen',
      rejectLabel: 'Abbrechen',
      accept: () => deleteTeacher(rowData),
    });
  };

  const deleteTeacher = async (rowData: Teacher) => {
    try {
      if (rowData.id) {
        await teacherApi.delete(rowData.id);
        toast.current?.show({
          severity: 'success',
          summary: 'Erfolg',
          detail: 'Lehrer gelöscht',
          life: 3000,
        });
        loadTeachers();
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

  const actionBodyTemplate = (rowData: Teacher) => {
    if (!isAdmin()) return null;
    
    return (
      <div className="flex gap-2">
        <Button
          icon="pi pi-pencil"
          className="p-button-rounded p-button-warning"
          onClick={() => editTeacher(rowData)}
          tooltip="Bearbeiten"
        />
        <Button
          icon="pi pi-trash"
          className="p-button-rounded p-button-danger"
          onClick={() => confirmDeleteTeacher(rowData)}
          tooltip="Löschen"
        />
      </div>
    );
  };

  const header = (
    <div className="flex justify-content-between align-items-center">
      <h2 className="m-0">👩‍🏫 Lehrer</h2>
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
      <Button label="Speichern" icon="pi pi-check" onClick={saveTeacher} />
    </div>
  );

  return (
    <div>
      <Toast ref={toast} />
      <ConfirmDialog />

      <div className="form-section">
        <h3>Neuen Lehrer hinzufügen</h3>
        <div className="grid">
          <div className="col-12 md:col-4">
            <div className="field">
              <label htmlFor="newName">Name *</label>
              <InputText
                id="newName"
                value={teacher.name}
                onChange={(e) => setTeacher({ ...teacher, name: e.target.value })}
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
                value={teacher.email}
                onChange={(e) => setTeacher({ ...teacher, email: e.target.value })}
                className="w-full"
                placeholder="email@example.com"
              />
            </div>
          </div>
          <div className="col-12 md:col-4">
            <div className="field">
              <label htmlFor="newSubject">Fach</label>
              <InputText
                id="newSubject"
                value={teacher.subject}
                onChange={(e) => setTeacher({ ...teacher, subject: e.target.value })}
                className="w-full"
                placeholder="z.B. Mathematik"
              />
            </div>
          </div>
        </div>
        <Button
          label="Lehrer hinzufügen"
          icon="pi pi-plus"
          className="p-button-success"
          onClick={addNewTeacher}
        />
      </div>

      {isAdmin() && (
        <DataTable
          value={teachers}
          header={header}
          loading={loading}
          paginator
          rows={10}
          rowsPerPageOptions={[5, 10, 25, 50]}
          globalFilter={globalFilter}
          filters={filters}
          emptyMessage="Keine Lehrer gefunden"
          className="p-datatable-sm"
          stripedRows
          showGridlines
        >
          <Column field="id" header="ID" sortable style={{ width: '80px' }} />
          <Column field="name" header="Name" sortable filter />
          <Column field="email" header="Email" sortable filter />
          <Column field="subject" header="Fach" sortable filter />
          <Column body={actionBodyTemplate} header="Aktionen" style={{ width: '150px' }} />
        </DataTable>
      )}

      {!isAdmin() && (
        <div className="p-4 bg-blue-50 border-round">
          <p className="text-blue-700">
            <i className="pi pi-info-circle mr-2"></i>
            Als Benutzer können Sie neue Lehrer hinzufügen. Die Liste ist nur für Administratoren sichtbar.
          </p>
        </div>
      )}

      <Dialog
        visible={dialogVisible}
        style={{ width: '450px' }}
        header={isEdit ? 'Lehrer bearbeiten' : 'Neuer Lehrer'}
        modal
        footer={dialogFooter}
        onHide={hideDialog}
      >
        <div className="field">
          <label htmlFor="name">Name *</label>
          <InputText
            id="name"
            value={teacher.name}
            onChange={(e) => setTeacher({ ...teacher, name: e.target.value })}
            className="w-full"
            required
            autoFocus
          />
        </div>
        <div className="field">
          <label htmlFor="email">Email</label>
          <InputText
            id="email"
            value={teacher.email}
            onChange={(e) => setTeacher({ ...teacher, email: e.target.value })}
            className="w-full"
          />
        </div>
        <div className="field">
          <label htmlFor="subject">Fach</label>
          <InputText
            id="subject"
            value={teacher.subject}
            onChange={(e) => setTeacher({ ...teacher, subject: e.target.value })}
            className="w-full"
          />
        </div>
      </Dialog>
    </div>
  );
};

export default TeacherList;
