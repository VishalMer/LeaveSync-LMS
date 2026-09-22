import { useState, useEffect } from 'react';
import { Trash2, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { holidayService } from '../services/holidayService';
import type { Holiday, TableColumn } from '../types';
import { formatDate } from '../utils/format';
import { PageHeader } from '../components/common/PageHeader';
import { DataTable } from '../components/tables/DataTable';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';
import { AddHolidayModal } from '../components/forms/AddHolidayModal';

import { LoadingSpinner } from '../components/common/LoadingSpinner';

export function Holidays() {
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [holidays, setHolidays] = useState<Holiday[]>([]);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const fetchHolidays = async () => {
    try {
      setIsLoading(true);
      const res = await holidayService.getHolidays();
      setHolidays(res.data);
    } catch (error: any) {
      toast.error(error.message || 'Failed to fetch holidays');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchHolidays();
  }, []);

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this holiday?')) return;
    
    try {
      await holidayService.deleteHoliday(id);
      toast.success('Holiday deleted');
      fetchHolidays();
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete holiday');
    }
  };

  const getHolidayBadge = (type: string) => {
    switch(type) {
      case 'NATIONAL': return 'amber' as const;
      case 'COMPANY': return 'indigo' as const;
      case 'OPTIONAL': return 'green' as const;
      default: return 'neutral' as const;
    }
  };

  const columns: TableColumn<Holiday>[] = [
    {
      id: 'name',
      header: 'Holiday Name',
      render: (row) => <span className="font-medium text-slate-900">{row.name}</span>
    },
    {
      id: 'date',
      header: 'Date',
      render: (row) => formatDate(row.date)
    },
    {
      id: 'type',
      header: 'Type',
      render: (row) => (
        <Badge variant={getHolidayBadge(row.type)}>
          {row.type}
        </Badge>
      )
    }
  ];

  if (user?.role === 'HR') {
    columns.push({
      id: 'actions',
      header: 'Actions',
      render: (row) => (
        <Button 
          variant="secondary" 
          size="sm" 
          onClick={() => handleDelete(row._id)}
          className="text-red-600 hover:bg-red-50 hover:border-red-200"
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      )
    });
  }

  if (isLoading) {
    return <LoadingSpinner label="Loading holidays..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <PageHeader 
          title="Company Holidays" 
          description="View the official holiday calendar for the year." 
        />
        
        {user?.role === 'HR' && (
          <Button onClick={() => setIsAddModalOpen(true)} leftIcon={<Plus className="w-4 h-4" />}>
            Add Holiday
          </Button>
        )}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <DataTable
          columns={columns}
          data={holidays}
          getRowId={(row) => row._id}
          emptyTitle="No holidays scheduled"
          emptyDescription="There are no company holidays registered in the system yet."
        />
      </div>

      <AddHolidayModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSuccess={fetchHolidays}
      />
    </div>
  );
}
