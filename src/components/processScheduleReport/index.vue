<template>
  <div class="app-container">
    <div class="head-container">
      <eHeader :machine="machine" :workGroup="workGroup" :permission="permission" />
      <crudOperation :permission="permission" />
    </div>
    <columnEditor showIsSort :table-column="tableColumn" />
    <el-table
      ref="paixu-table"
      v-loading="crud.loading"
      border
      :data="crud.data"
      row-key="index"
      id="printJS-form"
    >
      <template v-for="(item, index) in tableColumn">
        <el-table-column v-if="item.display" :key="index" :prop="item.field" :label="item.title" :width="item.width"
          align="center" :fixed="item.field === 'enabled' ? 'right' : false"
          :show-overflow-tooltip="item.field !== 'enabled'" :sortable="item.isSort" />
      </template>
      
      <template v-if="workGroup == 'PREPRESS'">
        <el-table-column prop="finishNumber" label="完成套数" align="center" width="120" show-overflow-tooltip />
        <el-table-column prop="banFinish" label="完成版数" align="center" width="120" show-overflow-tooltip />
      </template>
      <el-table-column v-else  prop="finish" label="完工数量" align="center" width="120" show-overflow-tooltip />
      <el-table-column prop="completionTime" label="完成时间" align="center" width="120" show-overflow-tooltip />
      <el-table-column prop="machName" label="生产设备" align="center" width="120" show-overflow-tooltip />
      <el-table-column prop="finishPeople" label="完工人" align="center" width="120" show-overflow-tooltip />
    </el-table>
    <pagination />

  </div>
</template>

<script>
import crudOperation from "@crud/CRUD.operation";
import { getMachine } from '@/api/production/schedule'
import columnEditor from '@/components/ColumnEditor'
import eHeader from './header'
import CRUD, { presenter, header, crud } from '@crud/crud'
import pagination from '@crud/Pagination'
import moment from "moment";
import { html2CanvasPrint } from '@/utils/printFile.js'
import XLSX from "xlsx";
import FileSaver from "file-saver";
export default {
  name: 'processScheduleReport',
  components: {
    eHeader,
    pagination,
    columnEditor,
    crudOperation
  },
  mixins: [presenter(), header(), crud()],
  props: {
    workGroup: {
      type: String,
      default: null
    },
    tableColumn: {
      type: Array
    },
    machId:{
      type: String,
      default:null
    }
  },
  cruds() {
    return CRUD({
      title: '工序排程报告',
      url: '/mes/work-plan/planSch',
      query: {
        timeState: 'planDate',
        hasPlan: '2',
        orderBy: 0,
        planDate: [moment().add(-1,'day').startOf('day').format("YYYY-MM-DD HH:mm:ss"),moment().add(-1,'day').endOf('day').format("YYYY-MM-DD HH:mm:ss")],
        finishShow: true,
        isOne: true
      }
    })
  },
  data() {
    return {
      // 权限
      permission: {
        add: ['admin'],
        edit: ['admin'],
        del: ['admin']
      },
      machine: [],
      title: '工序排程报告'
    }
  },
  created() {
    this.crud.optShow = {
      add: false,
      edit: false,
      del: false,
      download: false,
      upload: false,
      reset: true,
    };
    this.getMachine()
  },
  methods: {
    // 打印
    printReport() {
      const html = document.querySelector("#printJS-form").innerHTML;
      console.log('html' + '\n',  html);
      // 新建一个 DOM
      let div = document.createElement("div");
      const printDOMID = "printDOMElement";
      div.id = printDOMID;
      div.innerHTML = html;

      // 提取第一个表格的内容 即表头
      const ths = div.querySelectorAll(".el-table__header-wrapper th");
      const ThsTextArry = [];
      for (let i = 0, len = ths.length; i < len; i++) {
        ThsTextArry.push(ths[i].innerText);
      }
      // 第一个表格的内容提取出来后已经没用了 删掉
      div.querySelector(".el-table__header-wrapper").remove();

      // 将第一个表格的内容插入到第二个表格
      let newHTML = "<tr>";
      for (let i = 0, len = ThsTextArry.length; i < len; i++) {
        newHTML +=
          '<td style="text-align: center; font-weight: bold">' +
          ThsTextArry[i] +
          "</td>";
      }

      newHTML += "</tr>";
      div
        .querySelector(".el-table__body-wrapper table")
        .insertAdjacentHTML("afterbegin", newHTML);
      // 将新的 DIV 添加到页面 打印后再删掉
      document.querySelector("body").appendChild(div);
      let width = div.querySelector(".el-table__body-wrapper").scrollWidth;
      let height = div.clientHeight;
      html2CanvasPrint(div, width, height, this.callBack());
      div.remove();
    },
    callBack() {
    },
    // 导出
    exportExcel() {
      let excelName = '工序排程报告';
      if (this.crud.data.length === 0) {
        this.$message.warning("工序排程报告数据为空");
        return;
      }
      try {
        const $e = this.$refs["paixu-table"].$el;
        // 如果表格加了fixed属性，则导出的文件会生产两份一样的数据，所以可在这里判断一下
        let $table = $e.querySelector(".el-table__fixed");
        if (!$table) {
          $table = $e;
        }
        // 为了返回单元格原始字符串，设置{ raw: true }
        const wb = XLSX.utils.table_to_book($table, { raw: true });
        const wbout = XLSX.write(wb, {
          bookType: "xlsx",
          bookSST: true,
          type: "array"
        });
        FileSaver.saveAs(
          new Blob([wbout], { type: "application/octet-stream" }),
          excelName + ".xlsx"
        );
      } catch (e) {
        if (typeof console !== "undefined") console.error(e);
      }
    },
    /* 刷新之前 */
    async [CRUD.HOOK.beforeRefresh](crud, form) {
      crud.query.workGroup = this.workGroup
      if(crud.query.isOne){
        this.$set(this.crud.query,'machId',this.machId)
        this.$set(this.crud.query,'isOne',false)
      }
    },
    /* 刷新之后  操作了crud.data的数据 */
    [CRUD.HOOK.afterRefresh](crud, form) {
      this.crud.data.forEach((item, index) => {
        this.$set(item, 'index', index)
      })
    },
    async getMachine() {
      const res = await getMachine(this.workGroup)
      if (res.success) {
        this.machine = res.data.content
      }
    }
  }
}
</script>
<style lang="scss" scoped>
.head-container ::v-deep .comp_btn {
  top: 48px !important;
  right: 30px !important;
}

.expandTable ::v-deep .comp_btn {
  top: 0 !important;
  right: -1px !important;
  border: none;
  padding: 5px 8px;
}

.schedule ::v-deep.el-dialog__body {
  padding-top: 0;
}
</style>
