import React, { useState, useEffect, useRef } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { Toast } from 'primereact/toast';
import { Toolbar } from 'primereact/toolbar';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import { FilterMatchMode } from 'primereact/api';
import { studentApi } from '../services/api';
import { Student } from '../types';
import { useAuth } from '../context/AuthContext';

const StudentList: React.FC = () => {
  const [students, setStudents] = useState<Student[]>([]);
  const [student, setStudent] = useState<Student>({ name: '', email: '', klasse: '' });
  const [selectedStudents, setSelectedStudents] = useState<Student[]>([]);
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
    loadStudents();
  }, []);

  const loadStudents = async () => {
    try {
      setLoading(true);
      const response = await studentApi.getAll();
      setStudents(response.data);
    } catch (error) {
      toast.current?.show({
        severity: 'error',
        summary: 'Fehler',
        detail: 'Studenten konnten nicht geladen werden',
        life: 3000,
      });
    } finally {
      setLoading(false);
    }
  };

  const openNew = () => {
    setStudent({ name: '', email: '', klasse: '' });
    setIsEdit(false);
    setDialogVisible(true);
  };

  const editStudent = (rowData: Student) => {
    setStudent({ ...rowData });
    setIsEdit(true);
    setDialogVisible(true);
  };

  const hideDialog = () => {
    setDialogVisible(false);
    setStudent({ name: '', email: '', klasse: '' });
    setIsEdit(false);
  };

  // Funktion für das Inline-Formular (nur Hinzufügen)
  const addNewStudent = async () => {
    if (!student.name.trim()) {
      toast.current?.show({
        severity: 'warn',
        summary: 'Warnung',
        detail: 'Name ist erforderlich',
        life: 3000,
      });
      return;
    }

    try {
      // Immer neu erstellen (ohne ID)
      const newStudent = { name: student.name, email: student.email, klasse: student.klasse };
      await studentApi.create(newStudent);
      toast.current?.show({
        severity: 'success',
        summary: 'Erfolg',
        detail: 'Student hinzugefügt',
        life: 3000,
      });
      // Formular zurücksetzen
      setStudent({ name: '', email: '', klasse: '' });
      loadStudents();
    } catch (error) {
      console.error('Error adding student:', error);
      toast.current?.show({
        severity: 'error',
        summary: 'Fehler',
        detail: 'Fehler beim Hinzufügen. Ist das Backend erreichbar?',
        life: 5000,
      });
    }
  };

  // Funktion für den Dialog (Bearbeiten)
  const saveStudent = async () => {
    if (!student.name.trim()) {
      toast.current?.show({
        severity: 'warn',
        summary: 'Warnung',
        detail: 'Name ist erforderlich',
        life: 3000,
      });
      return;
    }

    try {
      if (isEdit && student.id) {
        await studentApi.update(student.id, student);
        toast.current?.show({
          severity: 'success',
          summary: 'Erfolg',
          detail: 'Student aktualisiert',
          life: 3000,
        });
      } else {
        await studentApi.create(student);
        toast.current?.show({
          severity: 'success',
          summary: 'Erfolg',
          detail: 'Student hinzugefügt',
          life: 3000,
        });
      }
      hideDialog();
      loadStudents();
    } catch (error) {
      toast.current?.show({
        severity: 'error',
        summary: 'Fehler',
        detail: 'Fehler beim Speichern',
        life: 3000,
      });
    }
  };

  const confirmDeleteStudent = (rowData: Student) => {
    confirmDialog({
      message: `Möchten Sie "${rowData.name}" wirklich löschen?`,
      header: 'Löschen bestätigen',
      icon: 'pi pi-exclamation-triangle',
      acceptClassName: 'p-button-danger',
      acceptLabel: 'Ja, löschen',
      rejectLabel: 'Abbrechen',
      accept: () => deleteStudent(rowData),
    });
  };

  const deleteStudent = async (rowData: Student) => {
    try {
      if (rowData.id) {
        await studentApi.delete(rowData.id);
        toast.current?.show({
          severity: 'success',
          summary: 'Erfolg',
          detail: 'Student gelöscht',
          life: 3000,
        });
        loadStudents();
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

  const leftToolbarTemplate = () => {
    return (
      <Button
        label="Neu"
        icon="pi pi-plus"
        className="p-button-success mr-2"
        onClick={openNew}
      />
    );
  };

  const actionBodyTemplate = (rowData: Student) => {
    if (!isAdmin()) return null;
    
    return (
      <div className="flex gap-2">
        <Button
          icon="pi pi-pencil"
          className="p-button-rounded p-button-warning"
          onClick={() => editStudent(rowData)}
          tooltip="Bearbeiten"
        />
        <Button
          icon="pi pi-trash"
          className="p-button-rounded p-button-danger"
          onClick={() => confirmDeleteStudent(rowData)}
          tooltip="Löschen"
        />
      </div>
    );
  };

  const header = (
    <div className="flex justify-content-between align-items-center">
      <h2 className="m-0">👨‍🎓 Studenten</h2>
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
      <Button label="Speichern" icon="pi pi-check" onClick={saveStudent} />
    </div>
  );

  return (
    <div>
      <Toast ref={toast} />
      <ConfirmDialog />

      <div className="form-section">
        <h3>Neuen Studenten hinzufügen</h3>
        <div className="grid">
          <div className="col-12 md:col-4">
            <div className="field">
              <label htmlFor="newName">Name *</label>
              <InputText
                id="newName"
                value={student.name}
                onChange={(e) => setStudent({ ...student, name: e.target.value })}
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
                value={student.email}
                onChange={(e) => setStudent({ ...student, email: e.target.value })}
                className="w-full"
                placeholder="email@example.com"
              />
            </div>
          </div>
          <div className="col-12 md:col-4">
            <div className="field">
              <label htmlFor="newKlasse">Klasse</label>
              <InputText
                id="newKlasse"
                value={student.klasse}
                onChange={(e) => setStudent({ ...student, klasse: e.target.value })}
                className="w-full"
                placeholder="z.B. 10A"
              />
            </div>
          </div>
        </div>
        <Button
          label="Studenten hinzufügen"
          icon="pi pi-plus"
          className="p-button-success"
          onClick={addNewStudent}
        />
      </div>

      {isAdmin() && (
        <DataTable
          value={students}
          header={header}
          loading={loading}
          paginator
          rows={10}
          rowsPerPageOptions={[5, 10, 25, 50]}
          globalFilter={globalFilter}
          filters={filters}
          emptyMessage="Keine Studenten gefunden"
          className="p-datatable-sm"
          stripedRows
          showGridlines
        >
          <Column field="id" header="ID" sortable style={{ width: '80px' }} />
          <Column field="name" header="Name" sortable filter />
          <Column field="email" header="Email" sortable filter />
          <Column field="klasse" header="Klasse" sortable filter />
          <Column body={actionBodyTemplate} header="Aktionen" style={{ width: '150px' }} />
        </DataTable>
      )}

      {!isAdmin() && (
        <div className="p-4 bg-blue-50 border-round">
          <p className="text-blue-700">
            <i className="pi pi-info-circle mr-2"></i>
            Als Benutzer können Sie neue Studenten hinzufügen. Die Liste ist nur für Administratoren sichtbar.
          </p>
        </div>
      )}

      <Dialog
        visible={dialogVisible}
        style={{ width: '450px' }}
        header={isEdit ? 'Student bearbeiten' : 'Neuer Student'}
        modal
        footer={dialogFooter}
        onHide={hideDialog}
      >
        <div className="field">
          <label htmlFor="name">Name *</label>
          <InputText
            id="name"
            value={student.name}
            onChange={(e) => setStudent({ ...student, name: e.target.value })}
            className="w-full"
            required
            autoFocus
          />
        </div>
        <div className="field">
          <label htmlFor="email">Email</label>
          <InputText
            id="email"
            value={student.email}
            onChange={(e) => setStudent({ ...student, email: e.target.value })}
            className="w-full"
          />
        </div>
        <div className="field">
          <label htmlFor="klasse">Klasse</label>
          <InputText
            id="klasse"
            value={student.klasse}
            onChange={(e) => setStudent({ ...student, klasse: e.target.value })}
            className="w-full"
          />
        </div>
      </Dialog>
    </div>
  );
};

export default StudentList;
