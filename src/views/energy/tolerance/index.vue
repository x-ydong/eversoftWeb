<!--气量管理--->
<template>
  <div class="app-container">
    <!-- 搜索表达 -->
    <div class="dynamicForm">
      <el-form :inline="true" :model="formInline" class="demo-form-inline">
        <el-form-item label="设备名称">
          <el-input
            v-model="formInline['设备名称']"
            clearable
            placeholder="设备名称"
            size="mini"
          ></el-input>
        </el-form-item>
        <el-form-item label="车间">
          <el-select
            v-model="formInline['车间']"
            placeholder="车间"
            clearable
            size="mini"
          >
            <el-option
              :label="item.label"
              :value="item.value"
              :key="index"
              v-for="(item, index) in farm"
            ></el-option>
          </el-select>
        </el-form-item>
        <!-- <el-form-item>
          <el-input
            v-model="formInline['搜索']"
            placeholder="综合搜索"
            size="mini"
          ></el-input>
        </el-form-item> -->
        <el-form-item>
          <el-button type="primary" @click="onSubmit" size="mini"
            >查询</el-button
          >
        </el-form-item>
      </el-form>
    </div>

    <div>
      <el-table :data="tableDataCopy" style="width: 100%">
        <el-table-column prop="设备名称" label="设备名称" width="180">
        </el-table-column>
        <el-table-column prop="设备类型" label="设备类型" width="180">
        </el-table-column>
        <el-table-column prop="在线状态" label="在线状态" width="180">
        </el-table-column>
        <el-table-column prop="车间" label="车间" width="180">
        </el-table-column>
        <el-table-column prop="日流量" label="日流量(吨)" width="180">
        </el-table-column>
        <el-table-column prop="月流量" label="月流量(吨)" width="180">
        </el-table-column>
        <el-table-column prop="当前数值" label="当前数值(吨)" width="180">
        </el-table-column>
        <el-table-column prop="状态" label="状态" width="180">
        </el-table-column>
        <el-table-column prop="" label="" width="180"> </el-table-column>
        <el-table-column fixed="right" label="操作" width="100">
          <template slot-scope="scope">
            <el-button @click="handleClick(scope.row)" type="text" size="small"
              >底数配置</el-button
            >
          </template>
        </el-table-column>
      </el-table>
    </div>

    <el-pagination
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"
      :page-sizes="[100, 200, 300, 400]"
      :page-size="10"
      layout=" prev, pager, next"
      :total="total"
    >
    </el-pagination>

    <el-dialog title="初始化配置" :visible.sync="dialogFormVisible" width="25%">
      <el-form :model="form">
        <el-form-item label="初始值(t)：">
          <el-input v-model="form.name" autocomplete="off"></el-input>
        </el-form-item>
        <el-form-item label="">
          <el-checkbox-group v-model="checkList">
            <el-checkbox label="API标准接口"></el-checkbox>
            <el-checkbox label="RS485通讯接口"></el-checkbox>
          </el-checkbox-group>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="dialogFormVisible = false">取 消</el-button>
        <el-button type="primary" @click="dialogFormVisible = false"
          >确 定</el-button
        >
      </div>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: "Tolerance",
  data() {
    return {
      formInline: {
        设备名称: "",
        车间: "",
        搜索: ""
      },
      form: { name: "" },
      dialogFormVisible: false,
      // current: 1,
      tableData: window.__TOLERANCE__,
      tableDataCopy: [],
      checkList: ["API标准接口", "RS485通讯接口"],
      total: window.__TOLERANCE__.length,
      farm: []
    };
  },
  mounted() {
    this.tableDataCopy = this.tableData.slice(0, 10);
    let farm = this.tableData.map(item => item["车间"]);
    let _farm =  Array.from(new Set(farm));
    this.farm =_farm.map(item=>{
      return {
        label:item,
        value:item,
      }
    })
  },
  methods: {
    onSubmit(e, current = 1) {
      this.tableDataCopy = [];
      let arr = [];
      for (let i = 0; i < this.tableData.length; i++) {
        const item = this.tableData[i];
        if (this.formInline["设备名称"]) {
          if (item["设备名称"].indexOf(this.formInline["设备名称"]) > -1) {
            arr.push(item);
          }
        } else if (this.formInline["车间"]) {
          if (item["车间"].indexOf(this.formInline["车间"]) > -1) {
            arr.push(item);
          }
        } else {
          arr.push(item);
        }
      }
      this.tableDataCopy = arr.slice((current - 1) * 10, current * 10);
      this.total = arr.length;
    },
    handleSizeChange(e) {
      this.current = e;
      this.onSubmit("", e);
    },
    handleCurrentChange(e) {
      this.current = e;
      this.onSubmit("", e);
    },
    handleClick(row) {
      this.dialogFormVisible = true;
    },
    filterData(condition, data) {
      //condition 传入的是查询条件，是一个对象
      //const condition = {
      //      字段: 值
      //    }
      //data 是本次需要筛选的数据源。
      let filter = (condition, data) => {
        return data.filter(item => {
          return Object.keys(condition).every(key => {
            if (condition[key] == "") return true;
            //这里是为了进行某个（或多个）条件的模糊查询做出的业务判断。key是对应的值。
            // let diff = key == 'gdsNm1' || 'gdsNm2' //多个条件模糊查询
            // let diff =
            //   key == "车间" || "设备名称" //单个条件模糊查询
            //     ? String(item[key]).indexOf(String(condition[key]).trim()) !==
            //       -1
            //     : String(item[key]) == String(condition[key]).trim();

            let diff =
              String(item[key]).indexOf(String(condition[key]).trim()) !== -1;
            return diff;
          });
        });
      };
      return filter(condition, data);
    }
  }
};
</script>

<style lang="scss" scoped></style>
